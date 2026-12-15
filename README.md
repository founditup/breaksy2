# Breaksy

Breaksy is an Expo/React Native recovery application backed by a Fastify API and Supabase Auth, PostgreSQL, Row Level Security, and private Storage.

**New to the project?** Read the [documentation overview](frontend/docs/README.md), then follow the [getting-started guide](frontend/docs/getting-started.md). The [feature walkthroughs](frontend/docs/workflows.md) and [troubleshooting guide](frontend/docs/troubleshooting.md) explain common app flows in plain language. Detailed API, database, operations, and release references are in [`frontend/docs/`](frontend/docs/).

## Requirements

- Node.js 22
- npm
- A modern browser for the web build; a native development build for features that require native modules
- Access to Supabase project `yrhjkzipdzycjevqepaf`

## Configure

```bash
cp backend-node/.env.example backend-node/.env
cp frontend/.env.example frontend/.env.local
```

Set the Supabase URL and publishable key in both files. Never place the Supabase service-role key, OpenRouter key, or payment secret in `frontend/.env.local`; those values are server-only. On a physical phone, `localhost` in the backend URL refers to the phone, not your computer.

## Run

Terminal 1:

```bash
cd backend-node
npm install
npm run dev
```

Terminal 2:

```bash
cd frontend
npm install
npm run web
```

Open `http://localhost:8081`. The API health endpoints are `http://127.0.0.1:3000/healthz` and `/readyz`.

## Verify

```bash
cd backend-node && npm run typecheck && npm test && npm run build
cd ../frontend && npm run lint && npx tsc --noEmit && npx expo-doctor
```

Database migrations are in `supabase/migrations`; also review the separate `frontend/supabase/migrations` sequence before deployment. Architecture, route parity, security controls, deployment guidance, and remaining external configuration are documented in `docs/PRODUCTION_READINESS_REPORT.md`.

To browse the Docsify site with its sidebar and search, serve `frontend/docs/` over HTTP (for example, `cd frontend/docs && python3 -m http.server 8094`) and open `http://localhost:8094`. The Markdown files can also be read directly in GitHub.
