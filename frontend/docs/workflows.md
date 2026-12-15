# How the app works

This page follows the actions a user takes. It is intended as a map for developers and support staff, not a promise that every external service is configured in a deployed build. For exact payloads and access rules, follow the linked reference pages and source files.

## Sign in and arrive at Home

1. The app restores a Supabase session, if one exists, in `src/context/AuthContext.tsx`.
2. `app/index.tsx` and `app/open.tsx` choose the entry route. A new or incomplete profile goes to onboarding; an onboarded user reaches the main tabs.
3. Onboarding saves profile and quit-plan data. Home then loads dashboard information and locally held progression state.

**If this fails:** check the Supabase URL/key in the client, the Auth provider and redirect configuration, then the `qb_profiles` table and its RLS policies. A working session and a readable profile are separate steps. See [Troubleshooting](troubleshooting.md#sign-in-or-profile-loading-fails).

## Record progress

The Home and Journey tabs show a streak, milestones, XP, and recovery actions. The app fetches recovery records through the Node API, but some progression values (such as Foxy cosmetics and game rewards) are saved on the device through `ProgressionContext`. This means the same account can have different local progression data on another device unless a specific feature syncs it.

Daily check-ins, cravings, journal entries, goals, and stats have separate screens and API routes. A few recovery writes can be queued during a network failure; community writes cannot. The exact offline list is in [Frontend architecture](frontend.md#persistence-and-sync).

## Talk to Buddy

1. The Coach tab shows conversations stored locally per user.
2. When a message is sent, the app sends that message and recent conversation context to `POST /api/coach/message`.
3. The Node API checks authentication and daily quota. Ordinary replies require configured OpenRouter access; certain urgent-message paths have local server handling.
4. The reply is added to the local thread. The app fetches quota again when possible.

The current free allowance is three messages per local day in the UI fallback; the server also enforces its own quota. Conversation history is not a cloud archive just because the app says it is private. See [Feature flows and limits](features.md#ai-buddy-coach) for the details and [Troubleshooting](troubleshooting.md#buddy-says-offline-or-repeats-a-response) when replies fail.

## Post and interact in Community

The Social tab combines feed, friends, chats, groups, and challenges. Its requests go through the authenticated API. Realtime subscriptions ask the app to refresh when data changes; they do not replace the server write that creates a post, request, or message.

| Action | Main screen | Server/data path |
| --- | --- | --- |
| Read or create a post; like or comment | `app/(tabs)/social.tsx` | Feed routes and Supabase social tables |
| Find someone and send a friend request | Social tab | User discovery and friend routes |
| Send a direct message | `app/chat/[id].tsx` | Community message routes and realtime updates |
| Create, manage, or message a group | `src/components/social/GroupsSection.tsx`, `app/group/[id].tsx` | Group routes, membership authorization, and messages |
| Start an audio/video call or group room | `app/call/[id].tsx`, `app/group-room/[id].tsx` | Signaling routes, realtime, WebRTC, and device permissions |

Server acknowledgement matters: the UI should not treat an unsent post or message as delivered. A user may read a feed while a write fails because the write needs a different policy, group membership, or network path. For detailed behavior see [Feature flows and limits](features.md#community); for route shapes see [API reference](api.md).

## Save a private progress selfie

The current selfie screen saves new photo assets **on the device**: IndexedDB for web and the app document directory for native. Metadata is also stored locally per owner. The screen can display or delete existing local photos, including photos saved on earlier days. A legacy cloud deletion path exists, but new screen captures are not automatically uploaded to Supabase.

The free/premium rules affect whether a new selfie can be added. Existing photos remain viewable or deletable. If a photo fails to save, check device/browser storage and permissions before investigating the database. See [Troubleshooting](troubleshooting.md#private-selfies-do-not-save-or-appear).

## Buy Premium

The app presents store packages from RevenueCat when available and uses local USD prices only as display fallbacks. On native, the product must exist in the matching Apple or Google store account and be attached to the RevenueCat offering. A successful store purchase must produce a verified entitlement, not just a completed button animation.

The Node API also contains a separate Razorpay payment path and server-side premium policy. The repository does **not** establish RevenueCat-to-Node entitlement synchronization. Therefore, a client-visible Premium state and the server's Buddy quota may disagree. Treat that as an integration gap to test and reconcile, not as a documentation detail to hide. See [RevenueCat setup](revenuecat.md) and [Backend architecture](backend.md#integrations).

## Data location at a glance

| Data type | Primary place in the current flow | What to remember |
| --- | --- | --- |
| Account and profile | Supabase Auth and PostgreSQL | Depends on database policies and matching project configuration. |
| Feed, friends, groups, notifications | Supabase through API/realtime | Requires network; not part of the app's offline write queue. |
| Buddy threads | Local browser/device storage | Recent history is sent to the API when asking Buddy. |
| New progress selfies | Local browser/device storage | Not a cross-device backup. |
| XP, game scores, Foxy cosmetics | Local progression storage | May differ on another device. |
| Subscription entitlement | RevenueCat with a local cache | Store and server policy must be tested separately. |

For table names, RLS, local keys, and migration order, use [Database and security](database.md).
