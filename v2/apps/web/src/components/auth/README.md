# Auth Components

Shared UI components for the Ztris authentication flow: login, registration, and password reset. All components live in a single file (`auth-card.tsx`) and are consumed by the `(auth)` route group pages.

## File Overview

### `auth-card.tsx`

Contains all auth-related UI as co-located internal components plus two public exports.

#### Exports

| Export | Type | Description |
|--------|------|-------------|
| `AuthPage` | Component | Animated split-panel view that toggles between login and register forms |
| `AuthCard` | Component | Static split-panel wrapper used by standalone pages (e.g., reset-password) |

#### Internal Components

| Component | Role |
|-----------|------|
| `ImagePanel` | Teal gradient decorative panel with floating stat cards and product copy. Accepts `mode` to switch headline text. |
| `FormSide` | Warm-gradient wrapper providing brand header, centered content slot, and copyright footer. |
| `LoginForm` | Email/password form with Zod validation, unverified-email detection, and resend-verification flow. |
| `RegisterForm` | Name/email/phone/password form with password-confirmation matching via Zod `.refine()`. |

## Props Interfaces

### `AuthPage`

```ts
{
  initialMode?: "login" | "register";  // defaults to "login"
}
```

The `mode` state controls which form is visible and where the image panel slides. Toggling updates the browser URL via `history.replaceState` (no navigation, no server round-trip).

### `AuthCard`

```ts
{
  children: React.ReactNode;           // form content to render
  formPosition?: "left" | "right";     // which side gets the form (default: "left")
}
```

Used by `/reset-password` to wrap its multi-step form in the same visual shell without the login/register toggle logic.

### `LoginForm` / `RegisterForm` (internal)

```ts
{
  onToggle: () => void;  // callback to switch between login and register
}
```

## Authentication Flow

```
  /login page                /register page             /reset-password page
       |                          |                           |
  AuthPage(login)           AuthPage(register)           AuthCard(right)
       |                          |                           |
  LoginForm                 RegisterForm              ResetPasswordPage
       |                          |                      (3-step wizard)
  POST /api/auth/login     POST /api/auth/register          |
       |                          |                   tRPC auth.sendResetCode
       v                          v                   tRPC auth.checkResetCode
  Set JWT cookie            Set JWT cookie            tRPC auth.resetPassword
       |                          |                          |
  router.push("/projects") router.push("/projects")  router.push("/login")
```

### Login details

1. `react-hook-form` + `zodResolver(loginSchema)` validates client-side (schema from `@ztris/shared`).
2. `POST /api/auth/login` validates server-side with the same `loginSchema`, checks bcrypt password, verifies email is confirmed, records login, creates JWT, sets `ztris-token` cookie.
3. If the API returns a "not verified" error, the form shows an inline banner with a "Resend verification email" button that calls `trpc.auth.resendVerification`.
4. On success, `router.push("/projects")` + `router.refresh()` navigates to the dashboard.

### Register details

1. Client-side `registerSchema` (defined locally) adds `name`, `phone`, `confirmPassword` with `.refine()` for password matching.
2. `POST /api/auth/register` validates with the shared `registerSchema`, hashes password with bcrypt (cost 12), auto-verifies email in development.
3. On success, redirects to `/projects`.

### Reset password details

A 3-step wizard (`"email" -> "code" -> "password"`) using local `useState` (no react-hook-form):

1. **Email step** -- calls `trpc.auth.sendResetCode`, stores returned `hashed` and `emailHashed` tokens.
2. **Code step** -- calls `trpc.auth.checkResetCode` with the hashed token and user-entered code.
3. **Password step** -- manual validation (min 8 chars, 1 digit, must match), then calls `trpc.auth.resetPassword`. On success, auto-redirects to `/login` after 2 seconds.

## Auth Layout Guard

The `(auth)/layout.tsx` is a server component that calls `getSession()`. If a valid session exists, it `redirect("/projects")` before rendering any auth page. This prevents authenticated users from seeing login/register forms.

## Key Patterns

### Validation

- **Login/Register**: `react-hook-form` with `zodResolver` for real-time field-level error messages.
- **Reset password**: Manual `useState`-based validation with `toast.error()` for rule violations.
- **Server-side**: Both the REST API route and tRPC procedures re-validate with the same Zod schemas.

### Error Handling

- API errors are caught in try/catch blocks and displayed via `sonner` toast notifications.
- Login supports URL search params (`?message=...&status=success|error`) for flash messages (e.g., after email verification redirect).
- Unverified email gets a dedicated inline warning banner with a resend action.

### Loading States

- All submit buttons use a local `loading` boolean (`useState`).
- Buttons show `disabled:opacity-60 disabled:cursor-not-allowed` when loading.
- Login button swaps text for an inline SVG spinner + "Signing in..." label.
- Register and reset buttons swap to text-only indicators ("Creating account...", "Sending...", etc.).

### Rate Limiting

The REST `/api/auth/*` handler applies an in-memory sliding-window rate limiter: max 5 requests per IP per 60-second window, returning `429` on excess.

### Animation

- **Desktop**: Image panel slides left/right via CSS `transition-[left]` with a cubic-bezier easing. Both forms are always mounted; the inactive one fades out with `opacity-0` and a translate offset, `pointer-events-none`.
- **Mobile**: Forms cross-fade with vertical translate. Image panel is hidden (`hidden lg:block`).

## Styling

All styling is Tailwind CSS utility classes. Shared helpers:

- `fieldCn(hasError)` -- input field classes, switches border color on validation error.
- `btnCn` -- primary teal button with shadow, hover glow, and active press scale.
- `cn()` from `@/lib/utils` (clsx + tailwind-merge).

## Dependencies

| Package | Usage |
|---------|-------|
| `react-hook-form` | Form state management for login and register |
| `@hookform/resolvers` | Connects Zod schemas to react-hook-form |
| `zod` | Schema validation (shared `loginSchema` + local `registerSchema`) |
| `@ztris/shared` | Shared Zod schemas (`loginSchema`, `LoginInput`) |
| `sonner` | Toast notifications for success/error feedback |
| `next/navigation` | `useRouter`, `useSearchParams`, `Link` for client-side navigation |
| `@/lib/trpc-client` | tRPC React hooks for `resendVerification` and reset-password mutations |
| `@/lib/utils` | `cn()` utility for conditional class merging |
| `@/lib/auth` | Server-side `getSession()` used in the auth layout guard |
