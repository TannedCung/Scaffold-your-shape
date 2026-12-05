# API Contracts: Scaffold Your Shape

Route table for every handler under `src/app/api/**/route.ts`. Request and response **shapes are not repeated here**:
each route parses its input with a zod schema and returns a DTO type, both exported from the domain's `model.ts`,
which is the single source of truth (the client's `client.ts` uses the same types). Follow the links.

Conventions (from `route()` in [`src/lib/http.ts`](../src/lib/http.ts)):

- Bodies are JSON. Success is `200` with the returned value as JSON (`null` for "no content"), or `201` where noted.
- Errors are `{ "error": string }` with `400` / `401` / `403` / `404` / `409`; zod failures are `400` with `{ error: "Invalid request", issues }`; anything else is a logged, generic `500`.
- **Auth:** `user` = NextAuth session required (401 otherwise); `optional` = session if present; `public` = no session; `assistant` = `Authorization: Bearer <assistant token>` (see [API_INTEGRATION_GUIDE.md](./API_INTEGRATION_GUIDE.md)).
- The acting user always comes from the session/token, never from params or body. Permission checks live in each domain's `server/policy.ts`.

Model links: [activities](../src/features/activities/model.ts) ·
[challenges](../src/features/challenges/model.ts) · [clubs](../src/features/clubs/model.ts) ·
[points](../src/features/points/model.ts) · [profile](../src/features/profile/model.ts) ·
[stats](../src/features/stats/model.ts) · [strava](../src/features/strava/model.ts) ·
[exercises](../src/features/exercises/model.ts) · [uploads](../src/features/uploads/model.ts) ·
[assistant](../src/features/assistant/model.ts)

## Activities

| Method | Path                               | Auth | What it does                                                    | Input → Output                                                     |
| ------ | ---------------------------------- | ---- | --------------------------------------------------------------- | ------------------------------------------------------------------ |
| GET    | `/api/activities`                  | user | List activities visible to the viewer (filters, paging)         | query `ActivityListQuery` → `ActivityPage`                         |
| POST   | `/api/activities`                  | user | Log an activity for the current user                            | `ActivityInput` → `201 Activity`                                   |
| GET    | `/api/activities/[id]`             | user | Activity with segments and points                               | → `ActivityDetail` (404 if missing/hidden)                         |
| PATCH  | `/api/activities/[id]`             | user | Edit own activity                                               | `ActivityPatch` → `Activity`                                       |
| DELETE | `/api/activities/[id]`             | user | Delete own activity                                             | → `null`                                                           |
| POST   | `/api/activities/[id]/reactions`   | user | Toggle the viewer's reaction (same type removes, other replaces) | `ReactionInput` → `ReactionResult`                                |
| GET    | `/api/activities/[id]/comments`    | user | List comments                                                   | query `limit` (1–100, default 50) → `ActivityComment[]`            |
| POST   | `/api/activities/[id]/comments`    | user | Add a comment                                                   | `CommentInput` → `201 ActivityComment`                             |
| POST   | `/api/activities/[id]/share`       | user | Record a share                                                  | `ShareInput` → `201 null`                                          |
| POST   | `/api/activities/batch/social`     | user | Reactions/comment counts for up to 50 activities (read-only; POST for the id list) | `SocialBatchInput` → `Record<activityId, SocialSummary>` |

## Clubs

| Method | Path                                  | Auth | What it does                                     | Input → Output                                         |
| ------ | ------------------------------------- | ---- | ------------------------------------------------ | ------------------------------------------------------ |
| GET    | `/api/clubs`                          | user | List clubs (`scope=all\|mine`, `q` search, `limit`/`offset`) | query `ClubListQuery` → `Club[]`                       |
| POST   | `/api/clubs`                          | user | Create a club (creator becomes admin)            | `ClubInput` → `201 Club`                               |
| GET    | `/api/clubs/[id]`                     | user | Club details incl. viewer's membership/permissions | → `Club`                                             |
| PATCH  | `/api/clubs/[id]`                     | user | Edit (creator or a manager role)                 | `ClubPatch` → `Club`                                   |
| DELETE | `/api/clubs/[id]`                     | user | Delete (creator only)                            | → `null`                                               |
| POST   | `/api/clubs/[id]/join`                | user | Join                                             | → `Club`                                               |
| DELETE | `/api/clubs/[id]/join`                | user | Leave                                            | → `Club`                                               |
| GET    | `/api/clubs/[id]/members`             | user | Member list (paged)                              | query `ClubMemberQuery` → `ClubMemberPage`             |
| PATCH  | `/api/clubs/[id]/members/[memberId]`  | user | Change a member's role (creator or admin)                 | `MemberRolePatch` → `ClubMember`                       |
| DELETE | `/api/clubs/[id]/members/[memberId]`  | user | Remove a member (creator/admin, or yourself)                      | → `null`                                               |
| GET    | `/api/clubs/[id]/activities`          | user | Members' activities, newest first (members only) | query `ClubActivityQuery` → `ActivityPage`             |
| GET    | `/api/clubs/[id]/leaderboard`         | user | Members ranked by points, computed on read       | query `ClubLeaderboardQuery` → `LeaderboardEntry[]` (points) |
| GET    | `/api/clubs/[id]/point-rates`         | user | Rate overrides + effective defaults (members and creator) | → `PointRateSettings` (points)          |
| PUT    | `/api/clubs/[id]/point-rates`         | user | Replace the club's overrides (creator or a manager role) | `PointRatesInput` (points) → `PointRateSettings`     |

## Challenges

| Method | Path                                    | Auth | What it does                                                 | Input → Output                                                  |
| ------ | --------------------------------------- | ---- | ------------------------------------------------------------ | --------------------------------------------------------------- |
| GET    | `/api/challenges`                       | user | List by `scope` (`discover`, `upcoming`, `mine`, `completed`), `q`, `type`, `limit`/`offset` | query `ChallengeListQuery` → `Challenge[]`                   |
| POST   | `/api/challenges`                       | user | Create a challenge                                           | `ChallengeInput` → `201 Challenge`                              |
| GET    | `/api/challenges/[id]`                  | user | Details incl. status and viewer's progress (computed)        | → `Challenge`                                                   |
| PATCH  | `/api/challenges/[id]`                  | user | Edit (creator)                                               | `ChallengePatch` → `Challenge`                                  |
| DELETE | `/api/challenges/[id]`                  | user | Delete (creator)                                             | → `null`                                                        |
| POST   | `/api/challenges/[id]/join`             | user | Join (respects visibility and `max_participants`)            | → `JoinResult`                                                  |
| DELETE | `/api/challenges/[id]/join`             | user | Leave                                                        | → `JoinResult`                                                  |
| GET    | `/api/challenges/[id]/leaderboard`      | user | Participants ranked by progress, computed from activities    | → `ChallengeStanding[]`                                         |
| GET    | `/api/challenges/[id]/activities`       | user | Participants' matching activities inside the challenge window | query `ChallengeActivitiesQuery` → `ActivityPage` (activities) |
| GET    | `/api/challenges/[id]/point-rates`      | user | Rate overrides + effective defaults (participants and creator) | → `PointRateSettings` (points)                         |
| PUT    | `/api/challenges/[id]/point-rates`      | user | Replace the overrides (creator)                              | `PointRatesInput` (points) → `PointRateSettings`                |

## Profile & stats

| Method | Path                   | Auth | What it does                                     | Input → Output                     |
| ------ | ---------------------- | ---- | ------------------------------------------------ | ---------------------------------- |
| GET    | `/api/profiles`        | user | Current user's profile (provisioned on first use) | → `ProfileView`                   |
| PUT    | `/api/profiles`        | user | Edit current user's profile                      | `ProfilePatch` → `ProfileView`     |
| GET    | `/api/stats/dashboard` | user | Dashboard numbers for the current user           | → `DashboardStats`                 |
| GET    | `/api/stats/profile`   | user | Own profile charts/stats                         | → `ProfileStats`                   |

## Strava

| Method | Path                            | Auth     | What it does                                                                 | Input → Output                              |
| ------ | ------------------------------- | -------- | ---------------------------------------------------------------------------- | ------------------------------------------- |
| GET    | `/api/auth/strava/connect`      | optional | Redirects to Strava's authorize page with a signed `state` (or to sign-in)   | → 302                                       |
| GET    | `/api/auth/strava/callback`     | optional | OAuth callback: verifies `state`, stores tokens; always redirects back to `/profile` with a result | query `code`, `state`, `error` → 302 (`StravaConnectError` in the query on failure) |
| POST   | `/api/auth/strava/disconnect`   | user     | Deauthorize and clear stored tokens                                          | → `null`                                    |
| GET    | `/api/strava/connection`        | user     | Whether the user has a usable Strava link (athlete id + complete token set)  | → `StravaStatus`                            |
| POST   | `/api/strava/import-activities` | user     | Import a page of Strava activities (upsert on `strava_id`)                   | `StravaImportInput` → `StravaImportResult`  |

## Uploads, exercises, auth

| Method   | Path                       | Auth   | What it does                                                         | Input → Output                                                  |
| -------- | -------------------------- | ------ | -------------------------------------------------------------------- | --------------------------------------------------------------- |
| POST     | `/api/upload/r2`           | user   | Upload one image to R2; body is the raw image bytes, size-capped (`MAX_IMAGE_BYTES`) and type-sniffed | query `folder` (`ImageFolder`, default `clubs`) → `UploadedImage` |
| GET      | `/api/exercises`           | public | Exercise library (reference content)                                 | query `ExerciseFilters` → `ExerciseList`                        |
| GET      | `/api/exercises/[slug]`    | public | One exercise                                                         | `ExerciseSlugParams` → `Exercise` (404 if missing)              |
| GET/POST | `/api/auth/[...nextauth]`  | public | NextAuth (Google sign-in, session, sign-out); provisions the profile on sign-in | NextAuth protocol                                   |

## Assistant & MCP

| Method | Path                    | Auth      | What it does                                                         | Input → Output                                                       |
| ------ | ----------------------- | --------- | -------------------------------------------------------------------- | -------------------------------------------------------------------- |
| POST   | `/api/assistant/pili`   | user      | Sends the message to Pili with a fresh assistant token; streams the reply | `AssistantMessageInput` → SSE of `AssistantStreamEvent` (assistant) |
| POST   | `/api/mcp`              | assistant | MCP JSON-RPC 2.0 (tools/resources acting as the token's user)        | JSON-RPC request → JSON-RPC response, or `202` for notifications     |
| GET    | `/api/mcp`              | public    | Health check: server name and capabilities                           | → `{ status, serverInfo, capabilities }`                             |

The assistant and MCP contracts are described in [API_INTEGRATION_GUIDE.md](./API_INTEGRATION_GUIDE.md).
