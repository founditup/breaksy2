import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mock, test } from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../src/features/premium/revenuecat.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;

function harness(platform, configured = true, development = false) {
  const pack = (id) => ({ product: { identifier: id, title: id, description: id, priceString: "$1.00" } });
  const offering = { monthly: pack("breaksy_monthly"), threeMonth: pack("breaksy_quarterly"), annual: pack("breaksy_yearly") };
  const customerInfo = {
    managementURL: "https://play.google.com/store/account/subscriptions",
    entitlements: { active: { premium: { isActive: true, productIdentifier: "breaksy_quarterly", originalPurchaseDate: "2026-12-01", expirationDate: "2027-03-01", willRenew: true, isSandbox: true } } },
  };
  const sdk = {
    configure: mock.fn(),
    getOfferings: mock.fn(async () => ({ current: offering })),
    trackCustomPaywallImpression: mock.fn(async () => { if (platform === "web") throw new Error("Unsupported on web"); }),
    purchasePackage: mock.fn(async () => ({ customerInfo })),
    restorePurchases: mock.fn(async () => customerInfo),
  };
  const env = configured ? { EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY: "public-test-android", EXPO_PUBLIC_REVENUECAT_WEB_API_KEY: "public-test-web" } : { EXPO_PUBLIC_REVENUECAT_TEST_API_KEY: "public-test-store" };
  const exports = {};
  vm.runInNewContext(compiled, {
    exports, __DEV__: development, process: { env },
    require: (name) => {
      if (name === "react-native") return { Platform: { OS: platform, select: (values) => values[platform] } };
      if (name === "react-native-purchases") return { __esModule: true, default: sdk, LOG_LEVEL: { DEBUG: "debug" } };
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  return { api: exports, sdk, offering };
}

test("web plan loading skips unsupported native paywall telemetry", async () => {
  const { api, sdk } = harness("web");
  const products = await api.fetchRevenueCatProducts("owner");
  assert.equal(products.map((item) => item.plan).join(","), "monthly,quarterly,yearly");
  assert.equal(sdk.trackCustomPaywallImpression.mock.callCount(), 0);
});

test("Android quarterly checkout uses Google Play's three-month offering", async () => {
  const { api, sdk, offering } = harness("android");
  await api.fetchRevenueCatProducts("owner");
  assert.equal(sdk.trackCustomPaywallImpression.mock.callCount(), 1);
  const result = await api.purchaseRevenueCatPlan("owner", "quarterly");
  assert.equal(sdk.purchasePackage.mock.calls[0].arguments[0], offering.threeMonth);
  assert.equal(result.active, true);
  assert.equal(result.plan, "quarterly");
});

test("existing store subscriptions can still be restored", async () => {
  const { api, sdk } = harness("android");
  const result = await api.restoreRevenueCatPurchases("owner");
  assert.equal(result.active, true);
  assert.equal(sdk.restorePurchases.mock.callCount(), 1);
});

test("missing SDK configuration never attempts a purchase", async () => {
  const { api, sdk } = harness("android", false);
  await assert.rejects(api.purchaseRevenueCatPlan("owner", "monthly"), /not configured/);
  assert.equal(sdk.purchasePackage.mock.callCount(), 0);
});

test("web never substitutes development test-store products for real store prices", async () => {
  const { api, sdk } = harness("web", false, true);
  assert.equal(api.hasRevenueCatConfiguration(), false);
  assert.equal((await api.fetchRevenueCatProducts("owner")).length, 0);
  assert.equal(sdk.configure.mock.callCount(), 0);
  assert.equal(sdk.getOfferings.mock.callCount(), 0);
});
