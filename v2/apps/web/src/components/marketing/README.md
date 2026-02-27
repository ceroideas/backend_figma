# Marketing Components

Reusable components for the public-facing marketing pages (`/`, `/value-tree`, `/simulacion-montecarlo`, etc.). All are rendered inside the `(marketing)` route group layout.

## Layout Composition

`app/(marketing)/layout.tsx` wraps every marketing page:

```
<div min-h-screen bg-[#e4e5e9] text-neutral-900>
  <MarketingNav />
  {children}          <-- page content, typically Section wrappers
  <MarketingFooter />
</div>
```

Pages build their content by composing `<Section>` blocks between the nav and footer.

---

## Components

### `marketing-nav.tsx` — `MarketingNav`

Fixed-position top navigation with scroll-aware glassmorphism and a responsive mobile menu.

| Prop | Type | Notes |
|------|------|-------|
| _(none)_ | | Stateless; reads scroll position internally |

**Behavior:**
- Slides in from `y: -100` on mount using `springSnappy` (imported from `section.tsx`).
- On scroll past 80 px the inner bar gains `rounded-2xl bg-white/70 backdrop-blur-xl border shadow-lg`.
- Desktop nav (`lg:` breakpoint) renders `contentLinks` inline; below `lg` a hamburger toggles a dropdown panel.
- CTA buttons: "Entrar" (login, hidden on mobile) and "Empezar gratis" (register, always visible).
- Logo: `next/image` loading `/logo-ztris.png` (100 x 34).

**Nav links** (defined in-file as `contentLinks`):
`/value-tree`, `/simulacion-montecarlo`, `/escenarios`, `/modelizacion-financiera`, `/distribuciones-estadisticas`

**Client component** (`"use client"`) -- requires `useState`/`useEffect` for scroll and menu state.

---

### `marketing-footer.tsx` — `MarketingFooter`

Four-column footer with brand, content links, product links, and contact info.

| Prop | Type | Notes |
|------|------|-------|
| _(none)_ | | Server component (no `"use client"` directive) |

**Columns:**
1. **Brand** -- Logo + one-liner description.
2. **Aprende** -- Same five content pages as the nav (defined in-file as `contentPages`).
3. **Producto** -- Login / register links.
4. **Contacto** -- `anlak.es`, `hello@anlak.es`, WhatsApp link.

**Bottom bar:** Copyright (dynamic year) and `anlak.es` link, separated by `border-t`.

---

### `section.tsx` — `Section`, `PillarBadge`, spring configs

Exports shared animation primitives used across all marketing pages.

#### `Section`

Scroll-triggered fade-and-rise wrapper using Framer Motion's `useInView`.

| Prop | Type | Default | Notes |
|------|------|---------|-------|
| `children` | `React.ReactNode` | -- | Required |
| `className` | `string` | `""` | Merged onto `<motion.section>` |
| `id` | `string` | `undefined` | HTML id for anchor links |

Triggers once when 20% of the element enters the viewport (`amount: 0.2, once: true`).
Animation: `opacity 0 -> 1, y 48 -> 0` with `springGentle`.

#### `PillarBadge`

Small numbered circle badge used as a section ordinal marker.

| Prop | Type | Notes |
|------|------|-------|
| `n` | `number` | Displayed inside the badge |

Renders a 40 x 40 px rounded-full span with teal accent styling.

#### Spring Configs

Two named transition presets exported for reuse:

| Export | Config | Feel |
|--------|--------|------|
| `springSnappy` | `{ type: "spring", stiffness: 300, damping: 28 }` | Quick, decisive motion (nav entrance) |
| `springGentle` | `{ type: "spring", stiffness: 120, damping: 20 }` | Soft reveal (section fade-in) |

---

## Design Tokens

| Token | Value | Usage |
|-------|-------|-------|
| Page background | `#e4e5e9` | Layout wrapper |
| Footer background | `#dcdee2` | Slightly darker than page |
| Text primary | `neutral-900` | Headings, active links |
| Text secondary | `neutral-500` / `neutral-600` | Body, nav links |
| Text muted | `neutral-400` | Footer copyright |
| Glassmorphism | `bg-white/70 backdrop-blur-xl border-neutral-200/60` | Scrolled nav bar, mobile menu |
| CTA button | `bg-neutral-900 text-white shadow-neutral-900/10` | Register button |
| Pillar badge | `bg-teal-500/10 border-teal-500/30 text-teal-700` | PillarBadge accent |
| Max content width | `max-w-6xl` (1152 px) | Nav + footer + sections |

---

## Dependencies

| Package | Used by | Purpose |
|---------|---------|---------|
| `framer-motion` | `MarketingNav`, `Section` | `motion.*` elements, `useInView` hook |
| `next/link` | `MarketingNav`, `MarketingFooter` | Client-side routing |
| `next/image` | `MarketingNav`, `MarketingFooter` | Optimized logo image |
| `react` | `MarketingNav`, `Section` | `useState`, `useEffect`, `useRef` |

---

## File Map

```
components/marketing/
  marketing-nav.tsx      "use client"  — fixed header, glassmorphism on scroll
  marketing-footer.tsx   server        — four-column grid footer
  section.tsx            "use client"  — Section, PillarBadge, spring configs
```
