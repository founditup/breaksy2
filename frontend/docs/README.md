# Breaksy documentation

Breaksy is a recovery companion built as one Expo application for Android, iOS, and web. A Node.js API handles most server operations, while Supabase provides sign-in, database storage, and realtime updates. Some personal data, such as new progress selfies and Buddy chat threads, stays on the device.

This site explains both **what the app does** and **where to change it**. Start with the guides below; the architecture and API pages are references for when you need more detail.

## Choose your path

| I want to... | Start here |
| --- | --- |
| Run the app for the first time | [Getting started](getting-started.md) |
| Understand a feature from screen to storage | [How the app works](workflows.md) |
| Find the source file for a screen or service | [Frontend](frontend.md) and [Backend](backend.md) |
| Diagnose a failed request, empty feed, or purchase | [Troubleshooting](troubleshooting.md) |
| Look up an endpoint | [API reference](api.md) |
| Understand tables, policies, or local storage | [Database and security](database.md) |
| Prepare a build or store release | [Setup and operations](operations.md), [Store release handoff](store-release.md) |
| Understand an unfamiliar term | [Glossary](glossary.md) |

## The system in one minute

```text
Android / iOS / web app (frontend/)
  |-- Supabase Auth --> sign-in session
  |-- Fastify API (backend-node/) --> recovery, community, coach, payments
  |-- Supabase Realtime --> updates to messages and notifications
  |-- device storage --> selected private history, photos, and settings
  `-- RevenueCat --> mobile subscription purchase and entitlement

Fastify API --> Supabase PostgreSQL + Row Level Security
            --> OpenRouter for ordinary Buddy responses (when configured)
```

The older `backend/` Python service is also in this repository. The root README and current guides use `backend-node/` for local development; do not assume both servers run in production.

## Important boundaries

- **Source code is not deployment proof.** A route or button in this repository may need database migrations, provider keys, store products, or platform permissions before it works in a live build.
- **Public client keys are not server secrets.** Every `EXPO_PUBLIC_*` value is bundled into the app. Service-role keys, payment secrets, and AI provider keys belong only on the server.
- **Local data is not automatically synced.** New progress selfies and Buddy conversation threads are device-local in the current flow. See [How the app works](workflows.md) before promising cross-device recovery.
- **Premium is split across systems.** The app reads RevenueCat entitlements, while the Node API has a separate payment-based premium policy. See [Feature flows](features.md) for the resulting limitation.
- **This is a recovery support app, not medical care.** Product documentation should not present Buddy or game content as diagnosis or treatment.

## Documentation map

- **Guides:** getting started, feature walkthroughs, troubleshooting, glossary.
- **Reference:** frontend, backend, features, API, database/security, operations, RevenueCat, and SEO/admin.
- **Release history:** [Store release handoff](store-release.md) records dated checks and blockers. Recheck external dashboards before treating a past status as current.

The site uses open-source Docsify and loads its JavaScript and theme from a CDN. Serve `frontend/docs/` over HTTP to use its sidebar and search; opening `index.html` directly as a `file://` page may not load the Markdown files. The [API reference](api.md) describes routes in source; it is not a generated or validated OpenAPI specification.
