# Ztris V2 API Routes

All API routes live under `apps/web/src/app/api/` using Next.js 15 App Router conventions.
Authentication is JWT-based (HS256 via `jose`), stored in an httpOnly cookie named `ztris-token` with a 7-day expiry.

---

## Overview

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/api/auth/login` | No | Authenticate user, set session cookie |
| POST | `/api/auth/register` | No | Create account, set session cookie |
| POST | `/api/auth/logout` | No | Clear session cookie |
| GET/POST | `/api/trpc/[...trpc]` | Via tRPC middleware | tRPC procedure handler (all business logic) |
| GET | `/api/sse/simulation/[jobId]` | Cookie | Server-Sent Events for simulation progress |
| POST | `/api/generate-cover` | Cookie | AI-generated project cover image |
| POST | `/api/chat` | Cookie | AI chat with streaming (Vercel AI SDK) |
| GET/POST/PATCH/DELETE | `/api/threads` | No | Stub: chat thread CRUD (localStorage-only) |
| GET | `/api/threads/[threadId]/messages` | No | Stub: returns empty messages array |
| GET | `/api/panel` | No (dev only) | tRPC Panel dev UI |

---

## Auth Routes

**File:** `auth/[...all]/route.ts`

A single catch-all handler dispatches on the URL path segment after `/api/auth/`.
Both GET and POST are exported (all actions accept POST; GET is a fallback).

### POST `/api/auth/login`

Authenticates a user and sets a session cookie.

**Request body** (validated by `loginSchema` from `@ztris/shared`):
```json
{ "email": "user@example.com", "password": "secret" }
```

**Success (200):**
```json
{ "user": { "id": 1, "name": "Alice", "email": "user@example.com", "isAdmin": false } }
```

**Error responses:**
- `400` -- Invalid JSON or validation failure (returns `error` + `details` with field errors)
- `401` -- Invalid credentials (wrong email or password)
- `403` -- Account disabled (`isEnabled` is false) or email not verified
- `429` -- Rate limit exceeded (5 requests per 60-second sliding window per IP)

**Side effects:** Creates a `UserLogin` record, updates `lastLoginAt`, sets `ztris-token` cookie.

### POST `/api/auth/register`

Creates a new user account.

**Request body** (validated by `registerSchema`):
```json
{ "name": "Alice", "email": "user@example.com", "password": "secret", "phone": "+34..." }
```

**Success (200):**
```json
{ "user": { "id": 2, "name": "Alice", "email": "user@example.com", "isAdmin": false } }
```

**Error responses:**
- `400` -- Validation failure
- `409` -- Email already registered
- `429` -- Rate limit exceeded

**Notes:** Password is hashed with bcrypt (cost 12). A 32-byte hex email verification code is generated. In development mode (`NODE_ENV === "development"`), email is auto-verified. The session cookie is set immediately.

### POST `/api/auth/logout`

Clears the `ztris-token` cookie.

**Response (200):**
```json
{ "success": true }
```

### Rate Limiting

All auth routes share an in-memory sliding-window rate limiter keyed by client IP (from `x-forwarded-for` or `x-real-ip`). Limit: **5 requests per 60 seconds**. Expired buckets are garbage-collected every 5 minutes.

---

## tRPC Handler

**File:** `trpc/[trpc]/route.ts`

Mounts the full tRPC `appRouter` from `@ztris/trpc` at `/api/trpc` using `fetchRequestHandler`. Both GET and POST are supported (GET for queries, POST for mutations).

**Context creation:** Each request resolves the session by reading the `ztris-token` cookie via `getSession()`, which verifies the JWT and loads the full `User` from Prisma. The context `{ prisma, user }` is passed to all procedures.

**Available routers:** `auth`, `project`, `node`, `scenery`, `formula`, `simulation`, `admin`.

Protected procedures require a valid session; public procedures (e.g., health checks) do not. See `@ztris/trpc` for the full procedure list.

---

## SSE Simulation Progress

**File:** `sse/simulation/[jobId]/route.ts`

Streams real-time simulation progress to the client over Server-Sent Events.

### GET `/api/sse/simulation/[jobId]`

**Auth:** Reads `ztris-token` cookie directly and verifies via `verifyToken()`. Also confirms the user owns the simulation's project.

**Response headers:**
```
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive
```

**SSE message format** (each sent as `data: <JSON>\n\n`):
```json
{ "jobId": "123", "progress": 42, "status": "running" }
```

**Status values:**
| Status | Meaning |
|--------|---------|
| `running` | Simulation in progress; `progress` is 0-99 |
| `completed` | Done; `progress` is 100; includes `executionTime` |
| `failed` | Simulation failed |
| `not_found` | No simulation with that ID |
| `timeout` | SSE stream timed out (5 minutes) |
| `error` | DB polling threw an exception |

**Protocol details:**
- Polls the `Simulation` table every **1 second** (`POLL_INTERVAL_MS`)
- Stream auto-closes on terminal states (`completed`, `failed`, `not_found`, `error`)
- Hard timeout at **5 minutes** (`TIMEOUT_MS`) to prevent zombie connections
- Route is marked `force-dynamic` to bypass Next.js caching

**Error responses (non-SSE):**
- `401` -- Missing or invalid token
- `403` -- User does not own the simulation's project

---

## Generate Cover Image

**File:** `generate-cover/route.ts`

Uses OpenRouter (Gemini 3 Pro Image Preview) to generate an AI cover image for a project.

### POST `/api/generate-cover`

**Auth:** `getSession()` -- requires valid cookie.

**Request body:**
```json
{ "projectId": 1, "projectName": "My Model", "prompt": "optional custom prompt" }
```

**Success (200):**
```json
{ "image": "data:image/png;base64,..." }
```

**Error responses:**
- `400` -- Missing `projectId` or `projectName`
- `401` -- Not authenticated
- `404` -- Project not found or not owned by user
- `500` -- Internal error during generation
- `502` -- OpenRouter API failure or no image returned

**Behavior:**
1. Verifies project ownership via Prisma
2. Uses provided `prompt`, or the project's saved `coverPrompt`, or a default prompt (teal-accented abstract geometric art)
3. Calls OpenRouter with `google/gemini-3-pro-image-preview`, requesting `["image", "text"]` modalities
4. Parses image from multiple response formats (Gemini native, OpenAI-style multimodal, inline_data)
5. Saves the base64 data URL to `project.thumb` in the database
6. Returns the image data URL to the client

---

## AI Chat

**File:** `chat/route.ts`

Streaming AI chat endpoint using the Vercel AI SDK (`ai` package) with OpenRouter as the LLM provider.

### POST `/api/chat`

**Auth:** `getSession()` -- requires valid cookie.

**Request body:**
```json
{
  "messages": [{ "role": "user", "content": "Show me the project tree" }],
  "threadId": "optional-uuid",
  "context": { "projectId": 1 }
}
```

**Response:** Streaming `UIMessageStreamResponse` (Vercel AI SDK protocol). The client consumes this with `useChat()`.

**System prompt:** Combines a visx chart library prompt with a Ztris-specific financial modeling prompt. When a `projectId` is provided, the prompt includes project metadata (name, year range, scenario names).

**Available tools** (AI can call these during the conversation):

| Tool | Description |
|------|-------------|
| `list_nodes` | Get full project tree with all nodes and sceneries |
| `add_node` | Create a new node under a parent |
| `update_node` | Change node name, type, distribution, or unit |
| `delete_node` | Remove a node (cascades to children) |
| `update_scenery` | Change year-by-year values for a scenario |
| `set_formula` | Set formula for a VARIABLE node |
| `run_simulation` | Execute Monte Carlo simulation inline |
| `query_project_db` | Run read-only SQL (SELECT/WITH only, max 100 rows) |
| visx chart tools | Generate interactive data visualizations |

All ztris tools are scoped to the authenticated user's ID. The AI model defaults to `anthropic/claude-sonnet-4-5-20250929` (configurable via `OPENROUTER_MODEL`). Execution is capped at 10 steps to prevent runaway tool loops.

**Supporting files:**
- `chat/ztris-prompt.ts` -- Builds the Ztris domain system prompt
- `chat/ztris-tools.ts` -- Defines all 8 ztris-specific AI tools with Zod schemas

---

## Chat Threads (Stubs)

**File:** `threads/route.ts` and `threads/[threadId]/messages/route.ts`

These are placeholder endpoints. Thread and message persistence is handled client-side in localStorage.

| Method | Path | Response |
|--------|------|----------|
| GET | `/api/threads` | `[]` |
| POST | `/api/threads` | `{ id, title }` (echoes input or generates UUID) |
| PATCH | `/api/threads` | `{ ok: true }` |
| DELETE | `/api/threads` | `{ ok: true }` |
| GET | `/api/threads/[threadId]/messages` | `{ messages: [] }` |

---

## tRPC Panel (Dev Only)

**File:** `panel/route.ts`

### GET `/api/panel`

Returns an HTML page rendering the `trpc-ui` panel, a GUI for exploring and testing all tRPC procedures. Returns `404` in production. Uses the `trpc-ui` package (optional dev dependency) to introspect the `appRouter`.

---

## Authentication Flow Summary

1. Client sends credentials to `/api/auth/login` or `/api/auth/register`
2. Server validates input, checks Prisma database, hashes/compares passwords
3. On success, creates a JWT (`jose` HS256) containing `{ userId, email, isAdmin }`
4. Sets `ztris-token` httpOnly cookie (secure in production, sameSite=lax, 7-day maxAge)
5. Subsequent requests: tRPC handler calls `getSession()` which reads cookie, verifies JWT, loads full `User` from DB
6. SSE and generate-cover routes verify the cookie directly via `verifyToken()` or `getSession()`
7. Logout clears the cookie

---

## Error Handling Patterns

- **Auth routes:** Try/catch at handler level returns `500` with generic message. Input validation uses Zod `safeParse` and returns `400` with flattened field errors.
- **tRPC:** Error handling is managed by tRPC's built-in error formatter and `TRPCError` codes.
- **SSE:** Errors during polling send a `{ status: "error" }` event and close the stream.
- **Generate-cover:** Catches fetch failures (returns `500`) and upstream API errors (returns `502`).
- **Chat:** Errors bubble through the Vercel AI SDK stream protocol.
- **All routes:** Prisma errors (connection, constraint violations) are caught at each handler's try/catch boundary.

---

## Environment Variables

| Variable | Used By | Purpose |
|----------|---------|---------|
| `AUTH_SECRET` | Auth routes, tRPC, SSE | JWT signing key (required in production) |
| `OPENROUTER_API_KEY` | generate-cover, chat | OpenRouter API authentication |
| `OPENROUTER_MODEL` | chat | Override default AI model (default: `anthropic/claude-sonnet-4-5-20250929`) |
| `DATABASE_URL` | All (via Prisma) | PostgreSQL connection string |
| `NODE_ENV` | Auth (auto-verify), Panel (404 guard) | Environment detection |
