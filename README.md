<div align="center">
  <img src="frontend/assets/images/icon.png" alt="Breaksy broken-chain logo" width="120" height="120">
  <h1>Breaksy</h1>
  <p>A habit-recovery companion for small, repeatable steps.</p>
</div>

Breaksy is an Expo and React Native application for Android, iOS, and web. It brings together progress tracking, a private companion, games, coaching, and a community. The main API is built with Fastify and TypeScript; Supabase provides authentication, PostgreSQL, Row Level Security (RLS), and realtime updates.

This README is the **starting point for developers**. It explains the moving parts and gets a local web environment running. The [full documentation](frontend/docs/README.md) goes deeper into [feature workflows](frontend/docs/workflows.md), [API routes](frontend/docs/api.md), [database security](frontend/docs/database.md), and [troubleshooting](frontend/docs/troubleshooting.md).

<p align="center">
  <img src="frontend/assets/images/mascot/foxy-level-1.jpg" alt="Foxy, Breaksy's 3D-style companion" width="420">
</p>
<p align="center"><em>Foxy, the evolving companion. Artwork is included in the app assets.</em></p>

## What is in the app?

| Area | What users can do | Where to start in the code |
| --- | --- | --- |
| Home and Journey | See a streak, milestones, progress, and daily actions | `frontend/app/(tabs)/index.tsx`, `frontend/app/(tabs)/journey.tsx` |
| Foxy and rewards | Earn XP, see the companion evolve, and manage cosmetics | `frontend/src/context/ProgressionContext.tsx`, `frontend/app/fox.tsx` |
| Buddy | Talk to a recovery-support coach in locally stored threads | `frontend/app/(tabs)/coach.tsx`, `backend-node/src/modules/coach/` |
| Games | Play Breaksy Run and Craving Crush | `frontend/app/games.tsx`, `frontend/public/breaksy-games/` |
| Community | Read and create posts, find friends, chat, join groups, and take challenges | `frontend/app/(tabs)/social.tsx`, `backend-node/src/modules/community/` |
| Private progress | Keep a quit plan, journal, and progress selfies | `frontend/app/quit-plan.tsx`, `frontend/app/selfies.tsx` |
| Premium | View purchase options, purchase, and restore access | `frontend/app/premium.tsx`, `frontend/src/features/premium/` |

The app's availability depends on configured services and the platform build. A visible screen or button does not prove that a store product, AI provider, database policy, or calling relay is configured in production. The [feature guide](frontend/docs/features.md) records the current source-code behavior and limits.

## How the pieces fit together

```text
Android / iOS / web app (frontend/)
  |-- Supabase Auth -----------------> user session
  |-- Fastify API (backend-node/) ---> recovery, community, Buddy, payments
  |-- Supabase Realtime -------------> message and notification refreshes
  |-- device/browser storage --------> selected personal data
  `-- RevenueCat --------------------> app-store subscriptions

Fastify API
  |-- Supabase PostgreSQL + RLS
  |-- OpenRouter for ordinary Buddy replies, when configured
  `-- Razorpay compatibility payment flow, when configured
```

The API normally acts with the signed-in user's Supabase token, so database policies matter even when an API route exists. The older `backend/` Python service remains in the repository, but this README and the local setup below use `backend-node/`. Do not assume both services are deployed.

### Where data lives

| Data | Current primary location | Important consequence |
| --- | --- | --- |
| Account, profile, recovery records, posts, friends, groups | Supabase | The app and API must point to the same project, with matching migrations and policies. |
| New progress selfies | Device file storage on native; IndexedDB on web | They are not automatically backed up to another device. |
| Buddy conversation threads | Device/browser storage | Recent thread context is sent to the API when a message is submitted. |
| Some XP, Foxy cosmetics, game progress | Device/browser storage | These values can differ across devices. |
| Subscription entitlement | RevenueCat, with a local cache | Store product setup and the installed build's public SDK key matter. |

The app has a **limited** offline outbox for selected recovery writes. Community posts and messages are not generally queued offline. For exact storage keys and sync behavior, see [frontend architecture](frontend/docs/frontend.md).

## Repository map

| Path | Purpose |
| --- | --- |
| [`frontend/`](frontend/) | Expo Router screens, shared components, assets, platform integrations, and web export |
| [`backend-node/`](backend-node/) | Current Fastify API, validation, auth checks, and tests |
| [`supabase/migrations/`](supabase/migrations/) | Main database schema, policies, functions, and realtime/storage changes |
| [`frontend/supabase/migrations/`](frontend/supabase/migrations/) | Additional migration sequence; reconcile it with the target database before applying changes |
| [`frontend/docs/`](frontend/docs/) | Browsable Docsify documentation and Markdown reference |
| [`docs/`](docs/) | Readiness and implementation reports |
| [`backend/`](backend/) | Older Python service; not the local API used below |

## Get running locally

### 1. Prerequisites

- Node.js **22** and npm.
- Access to a Supabase project with the required migrations and RLS policies.
- A modern browser for the web app. Android Studio or Xcode is needed for an emulator or simulator.
- A native development or production build for features that Expo Go cannot provide, including the app's WebRTC and purchase modules.

There are two local processes: the API on port `3000` and Expo's web server, normally on port `8081`. Supabase remains a separate hosted service.

### 2. Install dependencies

From the repository root:

```sh
cd backend-node
npm install
cd ../frontend
npm install
```

Each directory has its own package and lockfile. Do not run `npm run reset-project`; that starter script changes app files.

### 3. Configure environment files

From the repository root:

```sh
cp backend-node/.env.example backend-node/.env
cp frontend/.env.example frontend/.env.local
```

Fill in the same Supabase project URL and publishable key in both files:

| Backend variable | Frontend variable | Purpose |
| --- | --- | --- |
| `SUPABASE_URL` | `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public client connection key |
| `ALLOWED_ORIGINS` | `EXPO_PUBLIC_BACKEND_URL` | Allowed web origin / reachable API origin |

The frontend API client appends `/api` to `EXPO_PUBLIC_BACKEND_URL`. Use an origin such as `http://localhost:3000`, **not** `http://localhost:3000/api`. On a physical phone, `localhost` points to the phone. Use an API address that phone can reach.

Every `EXPO_PUBLIC_*` value is embedded in the client build. **Never put** a Supabase service-role key, OpenRouter key, payment secret, or private signing material there. Keep server secrets only in the backend environment or deployment secret manager. Do not commit populated `.env` files.

Google sign-in, Buddy's OpenRouter provider, RevenueCat, and TURN relay each have additional optional configuration. See [setup and operations](frontend/docs/operations.md) before testing those features.

### 4. Start the services

In terminal A:

```sh
cd backend-node
npm run dev
```

In terminal B:

```sh
cd frontend
npm run web
```

Open the URL printed by Expo, normally [http://localhost:8081](http://localhost:8081). For an emulator, use `npm run android` or `npm run ios` instead of `npm run web` on a supported machine.

### 5. Check the connection

1. Visit [http://127.0.0.1:3000/healthz](http://127.0.0.1:3000/healthz). This confirms only that the API process is listening; it does not test Supabase or OpenRouter.
2. Sign in with a test account in the configured Supabase project.
3. Open an authenticated screen and verify that it can load API data. Working sign-in does not by itself prove that database migrations or policies are correct.
4. If a request fails, use the [troubleshooting guide](frontend/docs/troubleshooting.md) to identify whether the issue is session, network, API, RLS, realtime, or device storage.

## Common development commands

Run API checks from `backend-node/`:

```sh
npm run typecheck
npm test
npm run build
```

Run frontend checks from `frontend/`:

```sh
npm run lint
npx tsc --noEmit
npx expo-doctor
```

The frontend package does not have a general `npm test` script. These checks do not replace physical-device testing for camera, calls, auth redirects, or purchases.

To make a static web export, run `npm run build:web` from `frontend/`. It writes to `frontend/dist/` and runs the SEO generator first. Check the configured public URL and generated sitemap before deploying to a different host.

## Documentation

| Guide | Best for |
| --- | --- |
| [Getting started](frontend/docs/getting-started.md) | A slower, step-by-step setup walkthrough |
| [How the app works](frontend/docs/workflows.md) | Following a user action from screen to API and storage |
| [Features and limits](frontend/docs/features.md) | Understanding current gates, quotas, and platform differences |
| [Frontend architecture](frontend/docs/frontend.md) | Navigation, contexts, storage, and offline behavior |
| [Backend architecture](frontend/docs/backend.md) | Routes, authorization, and external integrations |
| [API reference](frontend/docs/api.md) | Request and response shapes found in source |
| [Database and security](frontend/docs/database.md) | Tables, migrations, policies, and privacy boundaries |
| [Troubleshooting](frontend/docs/troubleshooting.md) | Diagnosing timeouts, empty feeds, calls, selfies, and Premium |
| [Store release handoff](frontend/docs/store-release.md) | Dated release notes and unresolved external setup |

The Docsify site adds a sidebar and search. From `frontend/docs/`, run `python3 -m http.server 8094` and open [http://localhost:8094](http://localhost:8094). The Markdown files also render directly on GitHub. Docsify loads its theme and script from a CDN; an offline browser may not render the site shell.

## Before a production release

- Verify the app and API build with the intended environment values; an existing APK or AAB does not update when a source file changes.
- Check applied Supabase migrations, RLS, storage policies, and realtime publication in the target project.
- Test login, feed, groups, chats, calls, selfies, and account deletion on the actual target platforms.
- Configure real Apple/Google store products and RevenueCat platform keys, then test purchase **and** restore.
- Reconcile client RevenueCat Premium state with the Node API's separate payment-based Premium policy before relying on server-enforced unlimited Buddy access.
- Confirm privacy disclosures, review access, signing credentials, and store submission state in the relevant dashboards.

The [production readiness report](docs/PRODUCTION_READINESS_REPORT.md) and [store release handoff](frontend/docs/store-release.md) contain more detail. They are dated source records, not proof that a current store release is live.

## Privacy and support boundaries

Breaksy is a habit-support companion, not a substitute for medical or emergency care. Avoid storing or sharing private photos, access tokens, payment data, or sensitive recovery details in public issues. Use test accounts and redact identifiers in bug reports. The [safe bug report template](frontend/docs/troubleshooting.md#safe-bug-report-template) lists useful diagnostics without exposing secrets.
