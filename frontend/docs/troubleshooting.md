# Troubleshooting

Start with the **first layer that fails**. A screen can be blank because of a missing session, an unreachable API, a database policy, a realtime subscription, or a device-only storage problem. Reinstalling the app or increasing a timeout will not fix every layer.

## A quick five-minute check

1. **Which build?** Note web, Expo Go, development build, or signed Android/iOS build. They do not have identical native capabilities.
2. **Which user and environment?** Confirm the app and API point to the same Supabase project. Do not paste access tokens or passwords into a bug report.
3. **Which request failed?** Capture the route, HTTP status, safe error code/message, and whether it failed on read or write. A timeout is different from a `401`, `403`, or validation error.
4. **Is the API reachable?** Visit `/healthz` at the configured API origin. This checks the process only, not the database or AI provider.
5. **Does it fail on one platform or all?** Mobile-only failures often involve an unreachable `localhost` URL, permissions, native modules, or a stale installed build.

## Symptom guide

### Sign-in or profile loading fails

- Check `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the build you actually installed. Updating `.env.local` does not update an already signed APK.
- Check the intended Supabase Auth project, email/provider settings, and redirect URLs. Then check whether `qb_profiles` exists and its policy permits the signed-in user to read their row.
- A `401` generally means the token/session is absent or invalid. A `403` can mean the user is authenticated but lacks access. Avoid reporting either as a generic network timeout.

### The app loads but API requests time out on a phone

- Inspect `EXPO_PUBLIC_BACKEND_URL`. `http://localhost:3000` from a physical phone is **the phone**, not the development machine.
- Make the API reachable from that device and use HTTPS for deployed builds. Check firewalls, the backend process, and the configured CORS origin for web.
- Test the exact same endpoint from the phone's network. `/healthz` being reachable does not prove authenticated endpoints or Supabase are healthy.
- Do not assume web success proves native success: the two builds can contain different environment values and native dependencies.

### Community feed is blank, slow, or a write fails

- First separate **initial GET** from **create/like/comment POST**. Different RLS policies or membership checks may apply.
- Check that the Node API is reachable and the bearer token is attached. Inspect the relevant feed, friends, or group route response and safe server logs.
- Confirm the target database has the required migrations and policies. Realtime refresh can lag or be disconnected, but it cannot make a failed write succeed.
- Group membership and admin permissions are enforced server-side. When group creation or adding a member fails, capture the route, status, and server error code before changing the UI.

### Direct or group chat appears empty

- Check that the user can read the conversation/group and that the message GET succeeds. An empty UI may be a true empty conversation, a failed fetch, or a policy denial.
- Check the send request separately. The recipient or group member may not have permission to read it even if the sender saw a local draft.
- Realtime affects how quickly another device sees the message. Refresh both clients to separate a subscription problem from missing data.

### Audio/video calls do not connect

- Test on a native build that includes WebRTC, not only Expo Go. Grant microphone/camera permission and check device/network policy.
- Confirm both participants can exchange call signals via API and realtime. A successful signal does not guarantee peer-to-peer media connectivity.
- Restrictive networks may need a working TURN relay. Client-visible TURN settings are not a secure secret store; manage relay credentials appropriately.

### Buddy says offline or repeats a response

- Check the response from `/api/coach/message`: authentication, quota, provider configuration, and provider timeout are different failures.
- The ordinary response path needs `OPENROUTER_API_KEY` on the **server** and a usable model. The app should never contain that key.
- Check what recent history and recovery context the client sends. Buddy threads are local; another device may not have the same context.
- A local quota fallback or urgent-message response is not evidence that the model endpoint is working. See [Feature flows](features.md#ai-buddy-coach).

### Private selfies do not save or appear

- Check whether the user's current access allows **adding** a new selfie. Existing photos may remain visible even when new uploads are locked.
- For web, check browser storage availability/quota and whether the same browser profile and origin are used. For native, check photo/camera permissions and available device storage.
- New selfies in this flow are device-local. Logging into another device will not populate them; a database query will not diagnose a local file failure.
- If the image is very large, inspect the image-preparation and native file-write path, not only the HTTP body limit.

### Premium price or unlock is wrong

- The displayed USD fallback price is **not** the store checkout price. Check the RevenueCat offering, package, store product, currency, and public SDK key used by the installed build.
- Test purchase and restore in the appropriate store test environment. Verify the entitlement after purchase.
- If Buddy still reports a free server quota, check the separate Node premium policy. The repository does not show RevenueCat entitlement synchronization to that policy.

## Safe bug report template

```text
Platform/build: Android development build, iOS release, or web URL
Environment: local, staging, or production (no secrets)
Screen and action: e.g. Groups > Add member > Send
Expected: What should happen
Actual: Exact visible error and whether data was saved
Request: Method + path + HTTP status + safe error code
Reproduction: Smallest repeatable steps
Time: Local time and timezone
```

Never include passwords, auth tokens, private photos, payment details, service-role keys, or full sensitive request bodies in screenshots, logs, or public issues. If the problem involves account data, use a test account and redact identifiers.
