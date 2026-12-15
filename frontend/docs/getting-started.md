# Getting started

This guide gets a developer from a fresh checkout to a local web build. It does not create a Supabase project or deploy the app. You need access to a project whose schema matches the migrations in this repository.

## 1. Know what you are starting

There are two processes in a typical local session:

| Process | Directory | Default address | Job |
| --- | --- | --- | --- |
| Fastify API | `backend-node/` | `http://127.0.0.1:3000` | Authenticated app requests, recovery, community, Buddy, and other server routes |
| Expo dev server | `frontend/` | `http://localhost:8081` for web | Serves the shared web/native app and reloads changes |

Supabase is a third service. The app and API both need the correct project URL and publishable key. The API is not a replacement for Supabase Auth or the database.

## 2. Install prerequisites

- Node.js 22 and npm. The Node API declares Node 22 as its supported major version.
- A Supabase project with the required migrations applied and appropriate access policies. See [Database and security](database.md).
- A browser for web development. Android Studio or Xcode is needed for an emulator/simulator.
- For native purchases and WebRTC, use a development or production native build. Expo Go cannot exercise every native module used here.

From the repository root, install each application's dependencies separately:

```sh
cd backend-node
npm install
cd ../frontend
npm install
```

Do not run `npm run reset-project`: that starter script changes app files and is not a setup step for Breaksy.

## 3. Configure the two environments

Copy the examples from the repository root:

```sh
cp backend-node/.env.example backend-node/.env
cp frontend/.env.example frontend/.env.local
```

Fill in the values for **the same Supabase project** in both files. At minimum:

| API: `backend-node/.env` | App: `frontend/.env.local` |
| --- | --- |
| `SUPABASE_URL` | `EXPO_PUBLIC_SUPABASE_URL` |
| `SUPABASE_PUBLISHABLE_KEY` | `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |
| `ALLOWED_ORIGINS` includes the web origin | `EXPO_PUBLIC_BACKEND_URL` points to the API origin |

For local web, the examples use API port 3000 and web port 8081. `EXPO_PUBLIC_BACKEND_URL` is the **origin**; the client appends `/api`. Do not add `/api` twice. On a physical phone, `localhost` refers to the phone, so use an API address the phone can reach (for example, a development machine on the same network or a deployed HTTPS API).

Optional settings enable Google sign-in, RevenueCat, TURN relay, and Buddy's OpenRouter provider. An unset provider key means ordinary AI messages cannot be served; it does not prevent the rest of the app from starting. [Setup and operations](operations.md) explains each variable.

> Never put `SUPABASE_SERVICE_ROLE_KEY`, `OPENROUTER_API_KEY`, or a payment secret in `frontend/.env.local` or any `EXPO_PUBLIC_*` variable. Do not commit populated environment files.

## 4. Start the API and app

In terminal A, from the repository root:

```sh
cd backend-node
npm run dev
```

In terminal B:

```sh
cd frontend
npm run web
```

Open the address Expo prints, normally `http://localhost:8081`. For an emulator, use `npm run android` or `npm run ios` instead of `npm run web` on a supported host. The app still needs its API and Supabase connections.

## 5. Check the wiring

1. Open `http://127.0.0.1:3000/healthz`. A response confirms the API process is listening; it does **not** prove Supabase or AI is healthy.
2. Load the app and sign in with a test account in the configured Supabase project.
3. Confirm that an authenticated screen loads server data. A working login alone does not establish that migrations, RLS, or API calls are correct.
4. If a screen fails, open [Troubleshooting](troubleshooting.md) and check the failing layer before changing code.

## 6. Run checks before a change is merged

```sh
cd backend-node
npm run typecheck
npm test
npm run build
```

```sh
cd frontend
npm run lint
npx tsc --noEmit
npx expo-doctor
```

The frontend package has no general `npm test` script. These checks are valuable but cannot replace device testing of camera, calls, authentication redirects, or in-app purchases.

## Where next?

- [How the app works](workflows.md) follows common user actions through UI, API, and storage.
- [Frontend](frontend.md) and [Backend](backend.md) explain code ownership.
- [API reference](api.md) lists request/response shapes found in the source.
