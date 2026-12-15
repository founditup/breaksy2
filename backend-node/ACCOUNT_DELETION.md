# Account Deletion

Profile > Delete Account & Profile opens the confirmation screen on web, Android
and iOS. The user must type `DELETE`. Offline requests are never queued.

## Production Setup

1. Apply `supabase/migrations/20261203224826_account_deletion.sql` to the same
   Supabase project used by the app and backend.
2. Set `SUPABASE_SERVICE_ROLE_KEY` on the backend only. Never put it in an
   `EXPO_PUBLIC_*` variable, app bundle or source control.
3. Deploy the backend and frontend. Rebuild native binaries or publish an
   appropriate compatible Expo update before expecting installed apps to change.

Without the migration or server secret, deletion fails closed with a 503 response.
The implementation does not constitute a production deployment.

## API

`DELETE /api/account`

- Authorization: `Bearer <current Supabase access token>`.
- JSON body: `{ "confirmation": "DELETE" }`. Additional fields are rejected.
- The authenticated user is the only deletion target; no target ID is accepted.
- Success: `{ "deleted": true }`, with `Cache-Control: no-store`.
- Rate limit: 3 requests per 10 minutes per configured rate-limit key.
- Errors: 401 unauthorized, 422 invalid confirmation, 503 not configured,
  502 media/session/Auth deletion failed.

The server preflights the migration, deletes user-prefixed objects from
`qb-media`, `qb-community` and `qb-selfies`, revokes refresh sessions globally,
and hard-deletes the Supabase Auth identity. Profile and dependent records cascade
inside the Auth deletion transaction. Owned groups transfer to an admin, or the
oldest remaining member; groups without other members are deleted. Payment audit
rows and editorial drafts retain their content but lose the deleted profile link.
External payment-provider retention is not changed by this endpoint.

Storage and Auth are separate services: if a later step fails, media may already
have been removed. The error must not be shown as successful account deletion.
Existing access JWTs are not themselves revoked by deleting an Auth user; backend
guards also call `getUser` and reject deleted identities. Do not remove that check.

After server confirmation, the app clears the local session, private selfies,
Buddy chats, progress caches and queued writes for this user. Other users' data
and shared device preferences are preserved. Cleanup failures show a retry action
without falsely claiming the server account still exists. Other devices' local
data must be removed on those devices.

Deleting an account does not cancel an App Store, Google Play or other paid
subscription. The screen warns the user and links to subscription management.

## Verification

Run backend `npm test` and `npm run typecheck`, frontend `npx tsc --noEmit`, and
Expo web/Android exports. `supabase/tests/account_deletion_fixture.sql` is a
self-contained regression fixture for an **empty disposable local PostgreSQL
database only**, run with `psql -v ON_ERROR_STOP=1 -f <fixture>`. It creates
synthetic identities and tests cascades, owner transfer and server-only preflight
permissions. Never run this fixture on a hosted or existing application database.
