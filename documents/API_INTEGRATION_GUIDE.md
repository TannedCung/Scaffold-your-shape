# Scaffold Your Shape - API Integration Guide

## Overview

The HTTP API lives in `src/app/api/**/route.ts`. Every route is a thin `route()` wrapper
([`src/lib/http.ts`](../src/lib/http.ts)) around a domain operation in `src/features/<domain>/server/ops.ts`.

- **Endpoint list:** [API_CONTRACTS.md](./API_CONTRACTS.md) (method, path, auth, purpose, input/output type).
- **Request/response shapes:** the zod schemas and DTO types in `src/features/<domain>/model.ts`. They are the contract; this guide does not copy them.
- **In-app callers:** use the typed functions in `src/features/<domain>/client.ts` (or the TanStack Query hooks in `hooks.ts`) rather than calling `fetch` by hand.

### Base URL

- **Development**: `http://localhost:3000/api`
- **Production (Docker + nginx)**: `https://<your-domain>/api`

### Requests and errors

- JSON bodies with `Content-Type: application/json` (exception: `POST /api/upload/r2` takes the raw image bytes).
- Params, query and body are validated by `route()` with the domain's zod schemas (allow-listed fields only).
- Error responses are always `{ "error": string }`:

| Status | Meaning                                                                    |
| ------ | -------------------------------------------------------------------------- |
| 400    | Validation failed (`{ error: "Invalid request", issues }` for zod errors) or bad input |
| 401    | No session (or no/invalid assistant token on `/api/mcp`)                   |
| 403    | Signed in but not allowed (domain `server/policy.ts`)                      |
| 404    | Not found, or hidden from this user                                        |
| 409    | Conflict (e.g. already joined, challenge full, Strava account linked elsewhere) |
| 413    | Upload too large                                                           |
| 500    | Unexpected error; logged server-side, generic message to the client       |
| 502    | The Pili assistant is unavailable                                          |

### Rate limiting

Done by nginx (`nginx.conf`), not the app: `/api/assistant/*` and `/api/mcp` at 10 requests/min per IP (burst 5), everything else at 100/min (burst 20).

## Authentication

### Browser sessions (NextAuth)

Users sign in with Google through NextAuth v4 (`/api/auth/[...nextauth]`, config in [`src/lib/auth.ts`](../src/lib/auth.ts)).
Sessions are JWT cookies (30 days). Routes with `auth: 'user'` read the user with `getSessionUser()` and return 401 without one.
There is no email/password sign-up and no public token API for third parties.

### Assistant token (Pili and MCP)

The external Pili assistant acts on behalf of one user with a short-lived **assistant token**:

1. The browser calls `POST /api/assistant/pili` with the session cookie.
2. The server mints a token for that user with `mintAssistantToken(userId)` (`src/lib/auth.ts`): a NextAuth-encoded JWT signed with `NEXTAUTH_SECRET`, audience `assistant`, valid for **15 minutes**.
3. The server POSTs to `PILI_API_ENDPOINT` with this body:

   ```json
   { "user_id": "<profile id>", "auth_token": "<assistant token>", "message": "<user text>", "stream": true }
   ```

4. Whenever Pili calls the MCP endpoint it **must** send `Authorization: Bearer <auth_token>`. `route({ auth: 'assistant' })` verifies it with `verifyAssistantToken`; a missing, expired or non-assistant token gets `401`.
5. Every MCP tool runs as the token's user. No tool accepts a user id, so Pili cannot act for anyone else.

## Assistant chat (`POST /api/assistant/pili`)

- **Input:** `AssistantMessageInput` in [`src/features/assistant/model.ts`](../src/features/assistant/model.ts) (`message`, 1–2000 chars).
- **Output:** `text/event-stream`. Each event is one line `data: <JSON>` followed by a blank line, where the JSON is an `AssistantStreamEvent`:
  - `{ "text": "..." }` — a chunk of the reply; append in order.
  - `{ "done": true }` — the reply finished.
  - `{ "error": "..." }` — the assistant failed mid-reply (the stream ends).
- If Pili cannot be reached or answers non-2xx, the route returns `502` JSON before any stream starts.
- Pili's own reply may be SSE (OpenAI-style chunks, `{content}`/`{text}` objects, JSON strings or raw text, ended by `[DONE]`), plain text, or a single JSON object. Normalising all of these into `AssistantStreamEvent` happens only in [`src/features/assistant/server/pili.ts`](../src/features/assistant/server/pili.ts).
- The browser client is `streamAssistantReply` in [`src/features/assistant/client.ts`](../src/features/assistant/client.ts). Aborting the request cancels the upstream Pili call.

## MCP endpoint (`/api/mcp`)

Implemented in [`src/features/mcp/server.ts`](../src/features/mcp/server.ts) and [`src/features/mcp/tools.ts`](../src/features/mcp/tools.ts).

- `GET /api/mcp` — public health check: `{ status: "ok", serverInfo, capabilities }`.
- `POST /api/mcp` — one JSON-RPC 2.0 message per request (`auth: 'assistant'`). Notifications (no `id`) get `202` with no body. Protocol version `2024-11-05`, server name `scaffold-your-shape-mcp-server`.

Methods: `initialize`, `ping`, `tools/list`, `tools/call`, `resources/list`, `resources/read`.

### Tools

Tool names and descriptions are part of the contract with Pili. Input JSON Schemas are generated from zod and served by `tools/list`; read them there (or in `tools.ts`) rather than from this page.

| Tool                    | What it does                                                                 |
| ----------------------- | ---------------------------------------------------------------------------- |
| `search_activities`     | Search the user's activities by text, with optional date range and limit (max 50) |
| `get_activity_details`  | One activity with segments and points (`activityId`)                         |
| `log_activity`          | Log a past activity; accepts our activity types and Strava sport types, and unit aliases, converting to the type's standard unit |
| `search_challenges`     | Search visible challenges by text; `scope` = discover (default), the user's in-progress, or completed |
| `get_challenge_details` | One challenge with status, participant count and the user's progress (`challengeId`) |
| `search_clubs`          | Search clubs; private clubs only when the user is a member                   |
| `get_club_details`      | One club with member count, privacy and the user's membership (`clubId`)    |
| `get_user_stats`        | The user's all-time statistics, trends, streaks, challenge and club summary  |

Tool results are `{ content: [{ type: "text", text: <JSON> }] }`. Domain errors (not found, forbidden, bad unit) come back as a tool result with `isError: true` so the model can react; invalid arguments are JSON-RPC error `-32602`, an unknown tool `-32601`.

### Resources

| URI                 | Content                                         |
| ------------------- | ----------------------------------------------- |
| `activities://list` | The user's most recent activities               |
| `challenges://list` | Upcoming and active challenges the user can see |
| `clubs://list`      | Clubs the user can see                          |

### Example

```http
POST /api/mcp
Authorization: Bearer <auth_token from the Pili request>
Content-Type: application/json

{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"search_activities","arguments":{"query":"run","limit":5}}}
```

## Adding or changing an endpoint

1. Add/adjust the zod schema and DTO type in the domain's `model.ts`.
2. Implement the use case in `server/ops.ts` (permission checks in `server/policy.ts`, SQL in `server/repo.ts`).
3. Expose it with `route()` in `src/app/api/.../route.ts` and a typed function in `client.ts`.
4. Add the row to [API_CONTRACTS.md](./API_CONTRACTS.md). If Pili should use it, add a tool in `features/mcp/tools.ts` and to the table above.
