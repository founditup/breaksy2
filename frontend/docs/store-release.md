# Store release handoff

## December 9, 2026 Premium Restoration

The owner reversed the removal request. Premium restrictions, trial notices,
upgrade prompts, purchases, restores, and subscription management are restored.
Plans remain monthly USD 9.99, quarterly USD 21.99, and yearly USD 59.99 reference
prices; actual checkout uses the configured store offering and local prices.
Buddy retains its three-message daily allowance. Games, selfies and Foxy keep
their seven-day trial rules; full quit-plan results require Premium. Existing
selfie fixes, privacy policy and account-deletion work remain untouched.

Verification: 198 backend tests, 5 mocked subscription regression tests, and
both TypeScript checks pass. No subscription
was created, cancelled or charged during the removal or restoration work.
Neither change has been deployed or submitted to Google Play.
Restored web/Android JavaScript exports are in `output/premium-restored-web` and
`output/premium-restored-android`; the withdrawn free-access exports are archived
under `output/withdrawn-free-access-*`, not intended for distribution. Browser QA
identified an unsupported web paywall-impression analytics call; it is now
native-only. These exports do not replace a signed store build or purchase test.
Web also no longer uses a native development test-store key as a fallback for
its own missing public SDK key, preventing sample prices replacing USD references.

Play Console's Subscriptions page is blocked: the account owner must set up a
Google Payments merchant account first. Reviewer sign-in details are still
empty. EAS still reports Entity Not Authorized for the Breaksy Expo project;
the current CLI credentials only grant access to bextechpros-team. Production
RevenueCat/Google Play products and platform credentials still need configuring
and an end-to-end purchase/restore test before a signed build can be released.
The existing draft listing still describes Premium, so no free-access wording
needs to be published. Google's testing and review requirements are unchanged.

## December 9, 2026 Google Play Update

Verified the authorized Allin1consultancy account and the existing Breaksy app
`com.breaksy.mobile`. The app remains a draft; no production release or new
signed build was submitted during this run.

### Saved in Play Console

- Default English listing: app name, 74-character short description and full description, status **Ready to send for review**.
- Updated 512x512 icon and 1024x500 feature graphic.
- Eight Android marketing mockups (01 through 08) from `output/store-mockups-realistic/play-store/`. Google permits at most eight phone previews; 09 and 10 remain local alternatives.
- Health & Fitness category; public support email and HTTPS app website.
- No-ads, non-government and no-financial-features declarations.
- Dashboard confirms **5 of 11 app-setup tasks complete**.

### Blocking Release

- Production application is disabled: **0 testers opted in**, no closed test released. Google requires at least 12 opted-in testers continuously for 14 days before applying for production access, followed by Google's review.
- Expo CLI still authenticates as `bextechpro` with a scope that cannot read Breaksy's existing Expo project. `build:list` returns Entity Not Authorized, including after checking without `EXPO_TOKEN`. No new build was attempted with a different package, project or signing identity.
- The app website works, but `https://breaksy-1.vercel.app/privacy-policy` returns 404. That broken URL was NOT submitted as the privacy policy. The Vercel CLI cannot access the linked Breaksy project (Not authorized), so the page could not be deployed there.
- Sign-in details require a working dedicated reviewer app account with full Premium access. Do not submit Supabase dashboard/admin credentials. Google says reviewers cannot create accounts, make purchases or rely on a free trial.
- Target-audience setup is blocked by incomplete sign-in details. The supplied privacy policy says the app is intended for ages 18+.
- Data safety, health declaration and content rating remain incomplete and need an accurate review of the final signed app and its providers.
- Existing marketing mockups use reconstructed UI and sample data, not freshly verified screenshots of a new signed build. Check/replace these against the final build before sending for review. Uploading or saving them does not establish production readiness.

Local asset source and status: `/Users/karthikeyan/Documents/Codex/2026-08-15/st/output/play-release-2026-12-09/`.

Next: correct Expo/Vercel project access; deploy privacy policy; provide a full-access reviewer account; complete app declarations; build and verify a fresh signed AAB; finish setup and release the closed test; recruit 12 real testers and run the required test; apply for production access and submit the production release after approval. Never represent the current draft as live.

## December 5, 2026 Check

- Store submission is still not complete. No release was published in this run.
- EAS `whoami` reports `bextechpro`, scoped to `bextechpros-team`. Reading Breaksy project `89a7ce5c-2c7e-43f8-bf86-4a35753f9d5b` fails with Entity Not Authorized. Sign in with the owning Expo account or grant this account access before building/submitting.
- App Store Connect opens the Apple sign-in form rather than the authenticated Breaksy listing.
- Google Play opens developer-account onboarding for the current Google login rather than the authorized Breaksy developer account. Do not create a new developer account as a workaround.
- Local web and Android JavaScript exports are build verification, not signed store submissions. Existing signing, subscriptions, disclosures, listing and testing requirements below must still be verified on the correct accounts.
- The content library contains 400 unpublished drafts, not 400 newly indexed pages. Its migration and the confirmed app-user admin allowlist entry are not deployed by source changes.

Last checked: November 27, 2026. Neither store submission is complete.

## Build identity

- Expo project: `@breaksy/breaksy`.
- iOS bundle ID: `com.breaksy.app`, registered in the Apple developer account.
- Android package: `com.breaksy.mobile`, confirmed available in Google Play Console.
- Production Android output: Android App Bundle (AAB), not APK.
- Android production build: `f7decfa3-ec63-4a55-bc2a-7632515a4d9e`.
- Android version: `1.0.9`, version code `11`.
- Build link: https://expo.dev/accounts/breaksy/projects/breaksy/builds/f7decfa3-ec63-4a55-bc2a-7632515a4d9e

The Android build finished successfully. Its AAB was uploaded to the Google Play internal-testing release editor and is being processed; the release has not been rolled out. Existing preview APKs use the previous package and are not this store build.

- Artifact: https://expo.dev/artifacts/eas/awuZlOAVUEv3U-b88mKtCyUk-MBww-FFtlhWoGSkS3s.aab
- Local artifact: `/Users/karthikeyan/Documents/Codex/2026-08-15/st/output/store-builds/breaksy-1.0.9-11-com.breaksy.mobile.aab`
- SHA-256: `bc5806230739c1e8c47b511b07a255684b8cd361ada9b258eb4afecce92fbf3f`
- ZIP integrity check passed.

## Store records

- App Store Connect: `Breaksy: Your Quit Companion`, app ID `6840046289`, status Prepare for Submission. https://appstoreconnect.apple.com/apps/6840046289/distribution
- Google Play: `Breaksy`, app ID `4972581595132887781`, draft setup. https://play.google.com/console/u/0/developers/6693435344654392503/app/4972581595132887781/app-dashboard
- The owner approved the alternate Apple listing name, creation/configuration of Apple distribution signing credentials, and all three Google app-creation declarations. The Google declarations were accepted when creating the record.

## Verified checks

- `npx tsc --noEmit` passed.
- `npx expo-doctor` passed all 18 checks.
- The updated Apple Developer Program License Agreement was accepted; App Store Connect no longer blocks app creation on that agreement.

These checks do not replace physical-device testing, purchase testing, or store review.

## Remaining blockers

- EAS has no usable iOS distribution signing credentials. An interactive build stopped at Apple authentication. The owner authorized certificate/profile creation. Uploads now work in Chrome profile Foundit (Google Play), but the Apple certificate request upload is still blocked in Chrome profile gmb until its ChatGPT extension has file URL access enabled by the user. A CSR and protected private key have been generated outside the repository; no certificate has yet been issued.
- Android internal tester email addresses have been requested from the owner. Do not invent recipients or claim the uploaded bundle is available to testers yet.
- Google Play requires a closed test with at least 12 opted-in testers for at least 14 days before this account can apply for production access. The dashboard currently shows 0 opted-in testers.
- The production EAS environment lists a RevenueCat test key but no iOS or Android production SDK keys. Configure real store products and platform SDK keys, then rebuild and test purchases before release.
- Store listings, actual release screenshots, review access, privacy disclosures, content ratings, availability, and subscription configuration still need completion and verification.

Do not publish recreated marketing mockups as verified screenshots of the shipped build. Do not place passwords, API secrets, or signing private keys in this document or source control.
