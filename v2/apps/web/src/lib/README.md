# `src/lib/` -- Shared Utilities

Core utility modules used across the Ztris web application. Every file here is
framework-agnostic or Next.js-specific and is imported via the `@/lib/*` path alias.

---

## File Overview

| File | Purpose |
|------|---------|
| `trpc-client.ts` | React-side tRPC client (browser) |
| `trpc-server.ts` | Server-side tRPC caller (RSC / route handlers) |
| `auth.ts` | JWT authentication helpers (sign, verify, session, cookies) |
| `utils.ts` | Tailwind CSS class-merge helper |
| `export-csv.ts` | Client-side CSV generation and download |
| `ztris-palette.ts` | Design token palette (brand, semantic, chart colors) |
| `motion.ts` | Framer Motion spring presets and animation variants |

---

## `trpc-client.ts` -- Browser tRPC Client

**Exports:** `trpc`, `getTRPCClient`

Creates the React Query-integrated tRPC client for use in client components.

```ts
import { trpc } from "@/lib/trpc-client";

// Inside a TRPCProvider wrapping QueryClientProvider:
const { data } = trpc.project.getById.useQuery({ id: 1 });
```

- Uses `createTRPCReact<AppRouter>()` typed against the monorepo's `@ztris/trpc` router.
- Transport: `httpBatchLink` pointing at `/api/trpc` (same-origin, cookie auth).
- Marked `"use client"` -- only imported in browser components / providers.

---

## `trpc-server.ts` -- Server-side tRPC Caller

**Exports:** `createServerCaller`

Provides a direct tRPC caller for use inside React Server Components and Next.js
route handlers, bypassing HTTP entirely.

```ts
const caller = await createServerCaller();
const project = await caller.project.getById({ id: 1 });
```

- Reads the current session via `getSession()` and injects it alongside the
  Prisma client into the tRPC context.
- Built with `createCallerFactory` from `@ztris/trpc`.
- **Dependencies:** `@ztris/trpc`, `@ztris/db`, `./auth`.

---

## `auth.ts` -- JWT Authentication

**Exports:** `SessionPayload`, `createToken`, `verifyToken`, `getSession`,
`setSessionCookie`, `clearSessionCookie`

Handles the full JWT lifecycle using the `jose` library (Web Crypto compatible).

| Function | Description |
|----------|-------------|
| `createToken(user)` | Signs a HS256 JWT containing `userId`, `email`, `isAdmin`. Expires in 7 days. |
| `verifyToken(token)` | Verifies and decodes a JWT. Returns `SessionPayload` or `null`. |
| `getSession()` | Reads the `ztris-token` cookie, verifies it, fetches the `User` from Prisma, and checks `isEnabled`. Returns `User \| null`. |
| `setSessionCookie(token)` | Writes the JWT into an `httpOnly`, `secure` (in prod), `sameSite: lax` cookie with a 7-day max-age. |
| `clearSessionCookie()` | Deletes the `ztris-token` cookie. |

**Security notes:**
- `AUTH_SECRET` env var is **required** in production; falls back to `"dev-secret"` in dev.
- Cookie is `httpOnly` to prevent XSS token theft.
- `getSession` also enforces `isEnabled`, so disabled users are rejected even with a valid token.

**Dependencies:** `jose`, `next/headers`, `@ztris/db`.

---

## `utils.ts` -- Class Name Merge

**Exports:** `cn`

```ts
cn("px-4 py-2", isActive && "bg-teal-600", className)
```

Combines `clsx` (conditional class joining) with `tailwind-merge` (deduplication
of conflicting Tailwind utilities). Used throughout every UI component.

**Dependencies:** `clsx`, `tailwind-merge`.

---

## `export-csv.ts` -- CSV Download

**Exports:** `exportToCsv`

```ts
exportToCsv(csvData, "my-simulation");
// Downloads: my-simulation-2026-02-26.csv
```

Generates a semicolon-delimited CSV from an array of `Record<string, number>`
rows and triggers an immediate browser download.

| Detail | Value |
|--------|-------|
| Delimiter | `;` (semicolon -- European / `de-DE` locale convention) |
| Decimal precision | 2 decimal places via `toFixed(2)` |
| First column header | `Valores` |
| File name pattern | `{name}-{YYYY-MM-DD}.csv` |
| MIME type | `text/csv` |

**No dependencies** (browser-only, uses `Blob` + `URL.createObjectURL`).

---

## `ztris-palette.ts` -- Design Token System

**Exports:** `ztris` (const object)

Single source of truth for every color in the application.

### Teal brand scale

Ten-step scale (`50`--`900`) mirroring Tailwind's teal, referenced in
`globals.css` as CSS custom properties. Primary brand shade is `teal.500`
(`#14b8a6`).

### Semantic tokens

| Token | Hex | Usage |
|-------|-----|-------|
| `positive` | `#3a9a6e` | Positive values, growth indicators |
| `positiveLight` | `#dcfce7` | Positive backgrounds |
| `negative` | `#E07070` | Losses, negative values |
| `negativeLight` | `#fecaca` | Negative backgrounds |
| `warning` | `#D4A340` | Warning states |
| `warningLight` | `#fef3c7` | Warning backgrounds |

### Chart tokens (`ztris.chart`)

Dedicated tokens for chart rendering: `bar`, `barLight`, `positiveFrom/To`
(gradient), `negativeFill`, `edge`, `p50`, `positiveGlow`, `negativeGlow`.

### Simulation run colors (`ztris.simulationColors`)

Seven distinct hues for overlaying multiple simulation runs:
teal, blue, red, amber, violet, pink, cyan.

The object is exported `as const` for full literal-type inference.

---

## `motion.ts` -- Animation Presets

**Exports:** `spring`, `cssTransition`, `fadeIn`, `fadeUp`, `fadeDown`,
`scaleFade`, `slideLeft`, `slideRight`, `staggerContainer`, `staggerItem`,
`tableRowStagger`, `breathingDot`

Reusable Framer Motion `Variants` and `Transition` objects so animations stay
consistent across the app.

### Spring presets (`spring.*`)

| Preset | Stiffness | Damping | Character |
|--------|-----------|---------|-----------|
| `default` | 200 | 24 | Balanced, everyday transitions |
| `snappy` | 400 | 30 | Fast, decisive interactions |
| `gentle` | 120 | 20 | Slow, relaxed reveals |
| `bouncy` | 300 | 15 | Playful overshoot |

### CSS transition helpers (`cssTransition.*`)

For elements outside Framer Motion (e.g., hover effects on plain HTML):
`fast` (120 ms), `normal` (200 ms), `slow` (350 ms). All use
`cubic-bezier(0.22, 1, 0.36, 1)` (ease-out-expo feel).

### Variant presets

| Variant | Animation |
|---------|-----------|
| `fadeIn` | Opacity 0 to 1 |
| `fadeUp` | Opacity + translate Y 12 px up |
| `fadeDown` | Opacity + translate Y 12 px down |
| `scaleFade` | Scale 0.95 + opacity (with exit) |
| `slideLeft` | Slide from off-screen left (with exit) |
| `slideRight` | Slide 16 px from right + fade |

### Stagger orchestration

- `staggerContainer(delay?)` -- parent variant; default 40 ms between children.
- `staggerItem` -- child variant (fade + 8 px upward).
- `tableRowStagger` -- child variant tuned for table rows (fade + 4 px leftward).

### Micro-interactions

- `breathingDot` -- infinite pulse (scale 1 to 1.3, opacity 0.7 to 1, 2 s loop).

**Dependencies:** `framer-motion` (types only at import time; variants are plain objects).

---

## Dependency Summary

| Module | External packages |
|--------|-------------------|
| `trpc-client.ts` | `@trpc/react-query`, `@trpc/client`, `@ztris/trpc` |
| `trpc-server.ts` | `@ztris/trpc`, `@ztris/db` |
| `auth.ts` | `jose`, `next/headers`, `@ztris/db` |
| `utils.ts` | `clsx`, `tailwind-merge` |
| `export-csv.ts` | (none -- browser APIs only) |
| `ztris-palette.ts` | (none -- pure data) |
| `motion.ts` | `framer-motion` (type imports) |
