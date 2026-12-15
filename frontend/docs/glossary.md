# Glossary

Short definitions for terms used throughout this site.

| Term | Meaning in Breaksy |
| --- | --- |
| **API** | The Node/Fastify service in `backend-node/`. The app calls routes such as `/api/dashboard` with a user's token. |
| **Auth session** | Supabase's signed-in state, including an access token. Having a session does not automatically grant access to every database row. |
| **Bearer token** | The user's access token sent in an `Authorization` header to authenticated API routes. Do not log or publish it. |
| **Client/public key** | A key intended to be embedded in a client build, such as a Supabase publishable key or RevenueCat public SDK key. It is not a substitute for authorization policies. |
| **Server secret** | A credential kept only in the backend environment, such as the Supabase service-role key, OpenRouter key, or payment secret. |
| **RLS** | Row Level Security: PostgreSQL rules that determine which rows a signed-in user can read or change. |
| **Migration** | A versioned SQL change in a `supabase/migrations/` directory. A file in Git does not mean it has been applied to a live project. |
| **Realtime** | Supabase change notifications used to refresh feeds, chats, calls, and notifications. It complements API requests; it is not the write itself. |
| **Local storage** | Browser or device data such as Buddy threads, selfies, and progression. It may be lost if app/browser storage is cleared and is not automatically available on another device. |
| **Entitlement** | RevenueCat's record that a user has a paid feature. The client can cache a verified entitlement for offline use. |
| **Offering/package** | RevenueCat's displayable set of store products and selectable purchase options. The store, not fallback UI text, determines the actual checkout price. |
| **Expo Go** | A general-purpose development app. Native modules such as this app's WebRTC and purchase integration need a compatible development or production build for full testing. |
| **EAS build** | Expo's build service for signed Android/iOS packages. A successful build is not the same as a published store release. |
| **AAB / APK** | Android App Bundle for store distribution / installable Android package used for previews or direct installation. |
| **WebRTC / TURN** | Peer media technology for calls / a relay used when peers cannot connect directly. API and realtime services carry signaling, not the audio/video stream itself. |
| **Outbox** | The app's limited queue of selected recovery writes waiting to be retried. It does not queue community messages or every action. |

For specific routes and tables, continue to [API reference](api.md) and [Database and security](database.md).
