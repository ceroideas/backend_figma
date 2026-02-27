# Marketing Site Architecture

## Overview

The `(marketing)` route group renders the public-facing marketing website for Ztris. It is a Next.js 15 App Router route group (parenthesized directory name), which means the `(marketing)` segment does not appear in the URL. All pages share a common layout with a fixed navigation bar and a four-column footer.

The content is entirely in Spanish, targeting the Spanish-speaking financial modeling market.

## Layout

**File:** `layout.tsx`

Wraps all marketing pages in a minimal shell:

- Background: `bg-[#e4e5e9]` (light warm grey)
- Text color: `text-neutral-900`
- Structure: `MarketingNav` (fixed top) + `{children}` + `MarketingFooter`
- No sidebar, no auth context -- purely static/presentational

## Pages

### 1. Landing Page (`/landing/page.tsx`)

The main homepage. Client component (`"use client"`) with heavy Framer Motion usage. Sections in order:

| Section | Description |
|---------|-------------|
| **Hero** | Full-viewport card with animated `TextRotate` cycling "Modela / Simula / Analiza / Decide", a `MagneticButton` CTA linking to `/register`, scroll-linked fade-out via `useScroll`/`useTransform`, and an animated `ValueTreeHero` diagram |
| **Features Overview** | Three-column grid: "Entiende las palancas", "Simula escenarios", "Toma mejores decisiones" |
| **Pillar 1: Value Tree** | Two-column layout with `PillarBadge n={1}`, descriptive text, bullet list, and `ValueTreeHero` chart |
| **Pillar 2: Monte Carlo** | Two-column (reversed) with `PillarBadge n={2}`, descriptive text, stat cards, and an SVG `HistogramChart` with animated bars and P10/P50/P90 percentile lines |
| **Pillar 3: Scenarios** | Two-column with `PillarBadge n={3}` and five animated scenario cards (Pesimista through Agresivo) |
| **Pillar 4: Waterfall** | Two-column (reversed) with `PillarBadge n={4}` and an SVG `WaterfallChart` showing decomposition bars |
| **How It Works** | Four-step grid: Construye, Parametriza, Simula, Decide |
| **Distributions Link** | Single card linking to `/distribuciones-estadisticas` |
| **FAQ** | Accordion with six Q&A items (`FAQItem` component with `AnimatePresence` expand/collapse) |
| **Anlak CTA** | Dark card promoting parent company anlak.es |
| **Final CTA** | Gradient headline with links to `/register` and `mailto:hello@anlak.es` |

### 2. Value Tree (`/value-tree/`)

**Purpose:** SEO content page explaining value trees (arboles de valor) and how they structure financial models.

- **page.tsx** -- Server component exporting `Metadata` (title, description, canonical, openGraph). Renders `<ValueTreeContent />`.
- **content.tsx** -- Client component with sections: Hero badge ("Modelizacion"), "Que es un value tree?", Anatomy (Root/Branches/Leaves with `PillarBadge`), Classic structures (P&L Tree, Unit Economics, SaaS Metrics, E-commerce), and CTA to `/register`.
- Contains a local `MiniTree` component similar to `ValueTreeHero` from the landing page.

### 3. Simulacion Monte Carlo (`/simulacion-montecarlo/`)

**Purpose:** SEO content page explaining Monte Carlo simulation methodology.

- **page.tsx** -- Server component with metadata. Renders `<SimulacionMonteCarloContent />`.
- **content.tsx** -- Client component with sections: Hero badge ("Simulacion"), "Que es la simulacion de Monte Carlo?" (historical context), 4-step process with `PillarBadge`, practical example with an animated `HistogramViz` (Canvas-based, draws bins with `requestAnimationFrame`), and CTA.

### 4. Escenarios (`/escenarios/`)

**Purpose:** SEO content page on scenario analysis and strategic planning.

- **page.tsx** -- Server component with metadata. Renders `<EscenariosContent />`.
- **content.tsx** -- Client component with sections: Hero badge ("Escenarios"), "Que es el analisis de escenarios?", `BranchingPaths` animated diagram (5 scenario cards from Pesimista to Agresivo), Types of scenarios (deterministic, sensitivity, stochastic), "Why not just one plan?" (4 reasons), and CTA.

### 5. Modelizacion Financiera (`/modelizacion-financiera/`)

**Purpose:** SEO content page positioning Ztris as a replacement for Excel-based financial modeling.

- **page.tsx** -- Server component with metadata. Renders `<ModelizacionContent />`.
- **content.tsx** -- Client component with sections: Hero badge ("Modelizacion"), "Que es la modelizacion financiera?", Excel problems grid (4 cards with rose-colored titles), Digital twin approach with `SpreadsheetToTree` animated transition, Common modeling patterns (Three-Statement, DCF, LBO, Budget vs Actual), and CTA.

### 6. Distribuciones Estadisticas (`/distribuciones-estadisticas/`)

**Purpose:** SEO content page cataloging the 11 statistical distributions supported by Ztris.

- **page.tsx** -- Server component with metadata. Renders `<DistribucionesContent />`.
- **content.tsx** -- Client component with sections: Hero badge ("Estadistica"), "Para que sirven las distribuciones?", 11-distribution grid (each with an SVG `DistCurve` mini-chart, name, alias, and use case), "Cual elegir?" decision tree (6 question-answer pairs), and CTA.
- Distributions covered: Normal, Triangular, Uniforme, PERT, Lognormal, Exponencial, Poisson, Binomial, Beta, Weibull, Geometrica.

## Shared Components

Located at `src/components/marketing/`:

### `MarketingNav` (`marketing-nav.tsx`)

- Fixed position, `z-50`
- Scroll-aware: applies frosted-glass pill style (`bg-white/70 backdrop-blur-xl rounded-2xl border shadow-lg`) after scrolling 80px
- Desktop: horizontal link row for all 5 content pages
- Mobile: hamburger toggle with animated dropdown panel
- CTAs: "Entrar" (text link to `/login`), "Empezar gratis" (dark button to `/register`)
- Logo: `<Image src="/logo-ztris.png" />`

### `MarketingFooter` (`marketing-footer.tsx`)

- Server component (no `"use client"`)
- Four-column grid: Brand description, "Aprende" (5 content page links), "Producto" (login/register), "Contacto" (anlak.es, email, WhatsApp)
- Background: `bg-[#dcdee2]` (slightly darker than layout background)
- Copyright line with current year

### `Section` (`section.tsx`)

- Wraps content sections with `useInView` detection (threshold 20%, fires once)
- Animates from `{ opacity: 0, y: 48 }` to `{ opacity: 1, y: 0 }` using `springGentle`
- Accepts `id` prop for anchor linking (e.g., `#features`)

### `PillarBadge` (`section.tsx`)

- Renders a numbered circle badge: 40x40px, teal background, mono font
- Used as section numbering in landing page pillars and content page step lists

### Spring Configs (`section.tsx`)

- `springSnappy`: `{ type: "spring", stiffness: 300, damping: 28 }` -- used for element entrances, card reveals
- `springGentle`: `{ type: "spring", stiffness: 120, damping: 20 }` -- used for hero text, section fade-ins

## Animation Patterns

All pages use Framer Motion extensively. Key patterns:

| Pattern | Usage |
|---------|-------|
| **Scroll-linked parallax** | Hero section only: `useScroll` + `useTransform` for fade-out and vertical shift as user scrolls |
| **InView reveal** | Every `<Section>` component, plus individual cards/items via `whileInView` |
| **Staggered entry** | Grid items use `delay: i * 0.04-0.1` for sequential reveal |
| **SVG path animation** | Value tree connectors use `pathLength` animation from 0 to 1 |
| **Bar chart animation** | Histogram and waterfall bars animate height from 0 with eased timing |
| **AnimatePresence** | FAQ accordion expand/collapse, value badge appearance |
| **Magnetic cursor tracking** | `MagneticButton` on landing hero: `useMotionValue` + `useSpring` for cursor-following offset |
| **Text rotation** | `TextRotate` component cycles hero verbs with character-level stagger |
| **Canvas animation** | Monte Carlo page uses `requestAnimationFrame` for histogram bin growth |
| **Scale entrance** | Tree nodes animate from `scale: 0` to `scale: 1` with spring physics |

## Design Tokens

### Colors

| Token | Hex | Usage |
|-------|-----|-------|
| Primary teal | `#4ECDC4` | Brand color, CTAs on pillar pages, badges, distribution curves |
| Dark teal | `#2BA8A0` | Hover states, gradient endpoints, text accents |
| Light teal | `#A8E6E0` | Borders, lighter distribution curves |
| Layout background | `#e4e5e9` | Page background via layout |
| Footer background | `#dcdee2` | Slightly darker footer |
| Dark surface | `#0B1120` | OG images background, CTA button text on pillar pages |
| Neutral-900 | Tailwind default | Primary text, hero buttons on landing |
| Rose/Red accents | `#ef4444`, rose-500 | Negative values, Excel problem titles, percentile lines |
| Emerald/Green accents | `#10b981`, `#34d399` | Positive values, waterfall bars |
| Amber accents | Tailwind amber | Warning scenarios, cost-related leaves |

### Typography

- Headlines: `font-extrabold tracking-tight` at sizes up to `text-[5.5rem]`
- Body: `text-slate-500 leading-relaxed`
- Monospace: `font-mono` (via `var(--font-mono)`) for numerical values, stat labels, chart axes
- Size scale for headlines: `text-4xl sm:text-5xl md:text-6xl` (responsive)

### Spacing

- Section padding: `py-20` to `py-28` with `px-6`
- Max widths: `max-w-3xl` (CTAs, FAQ), `max-w-4xl` (content), `max-w-5xl` (two-column layouts), `max-w-6xl` (distribution grid, nav)
- Card border radius: `rounded-2xl` (standard), `rounded-3xl` (hero, chart containers)
- Frosted glass: `bg-white/70 backdrop-blur-sm border border-neutral-200/60`

## SEO Considerations

### Metadata

Each pillar page exports a `Metadata` object from its server-component `page.tsx`:
- `title` -- descriptive, keyword-rich Spanish title
- `description` -- 1-2 sentence summary
- `alternates.canonical` -- canonical URL path
- `openGraph.title` and `openGraph.description` -- duplicated for social sharing

### OpenGraph Images

Every page directory (except `/landing`) includes an `opengraph-image.tsx` file:
- Edge runtime (`export const runtime = "edge"`)
- Generates 1200x630 PNG via `ImageResponse` from `next/og`
- Dark gradient background (`#0B1120`) with teal accent glow circles
- Ztris "Z" logo badge + page title + subtitle
- Root-level `opengraph-image.tsx` covers the landing page

### URL Structure

All pillar pages use SEO-friendly Spanish slugs:
- `/value-tree` (English term kept for international recognition)
- `/simulacion-montecarlo`
- `/escenarios`
- `/modelizacion-financiera`
- `/distribuciones-estadisticas`

## Auth Flow Connection

The marketing site connects to the authenticated application at multiple touch points:

- **Primary CTA** ("Empezar gratis"): links to `/register` throughout the landing page and all pillar pages
- **Secondary CTA** ("Entrar"): links to `/login` in the navbar and footer
- **Navbar**: permanent "Empezar gratis" button (dark, shadowed) and "Entrar" text link
- **Footer**: "Iniciar sesion" and "Crear cuenta" under the "Producto" column
- **Contact fallback**: `mailto:hello@anlak.es` and WhatsApp link for manual onboarding

The auth routes (`/login`, `/register`) live under the `(auth)` route group with their own layout, separate from the marketing layout. Users transition from the marketing site's neutral grey/teal design to the auth flow seamlessly via standard Next.js `<Link>` navigation.
