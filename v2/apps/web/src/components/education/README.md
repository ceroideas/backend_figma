# Education Components

Contextual help system that surfaces educational content about each page via a slide-out drawer. Users click a BookOpen icon on any supported page to read topic-specific guides rendered from Markdown.

## Architecture

```
EducationButton (trigger)
  -> EducationDrawer (slide-out panel)
       -> MarkdownRenderer (styled Markdown-to-React)
```

Content is stored as plain TypeScript objects in `@/content/education/` (one file per page slug). No database or network calls -- everything is bundled at build time.

## Components

### `education-button.tsx`

Compact icon button that opens the education drawer for a given page.

```ts
interface EducationButtonProps {
  pageSlug: string; // Key into the content map (e.g. "build", "simulate")
}
```

- Calls `getPageContent(pageSlug)` to look up content from `@/content/education`
- Renders nothing (`null`) if no content exists for the slug
- Manages open/close state for the `EducationDrawer`
- Renders a 36x36px rounded button with a `BookOpen` icon (Lucide)

### `education-drawer.tsx`

Full-height right-side drawer with animated transitions and tabbed sections.

```ts
interface EducationDrawerProps {
  open: boolean;
  onClose: () => void;
  content: PageEducation; // From @/content/education/types
}
```

- Slides in from the right using Framer Motion spring animation
- Displays a dismissible backdrop overlay with blur
- Header shows the content `title` and `subtitle` with a close button
- Horizontal tab bar lets users switch between `content.sections[]`
- Section transitions use a fade + vertical slide animation
- Optional `crystalBallNote` renders in a highlighted amber footer bar

### `markdown-renderer.tsx`

Styled wrapper around `react-markdown` with custom component overrides.

```ts
interface MarkdownRendererProps {
  content: string; // Raw Markdown string
}
```

Renders GFM Markdown (via `remark-gfm`) with Tailwind-styled overrides for: headings (h1-h3), paragraphs, lists (ordered/unordered), bold, italic, blockquotes, inline/block code, tables, horizontal rules, and external links.

## Content Loading

All educational content lives in `src/content/education/`:

| File                | Slug            | Page                         |
|---------------------|-----------------|------------------------------|
| `build.ts`          | `build`         | Build (node tree editor)     |
| `simulate.ts`       | `simulate`      | Simulate (Monte Carlo)       |
| `inspect.ts`        | `inspect`       | Inspect (interaction analysis)|
| `scenario.ts`       | `scenario`      | Scenario comparison          |
| `waterfall.ts`      | `waterfall`     | Waterfall chart              |
| `distributions.ts`  | `distributions` | Distribution reference       |
| `glossary.ts`       | `glossary`      | Glossary of terms            |
| `projects.ts`       | `projects`      | Projects list                |

Each file exports a `PageEducation` object:

```ts
interface PageEducation {
  pageSlug: string;
  title: string;
  subtitle: string;
  sections: EducationSection[];   // Tabbed content sections
  crystalBallNote?: string;       // Optional tip shown in drawer footer
}

interface EducationSection {
  id: string;
  title: string;       // Tab label
  content: string;     // Markdown body
}
```

The `index.ts` barrel registers all content in a `Record<string, PageEducation>` map and exports `getPageContent(slug)` for lookup.

## Page Integration

The `EducationButton` is placed in each page's toolbar/header area:

- **Build** -- `BuildToolbar.tsx` with `pageSlug="build"`
- **Simulate** -- `simulate/page.tsx` with `pageSlug="simulate"`
- **Inspect** -- (content registered, not yet wired)
- **Scenario** -- `scenario/page.tsx` with `pageSlug="scenario"`
- **Waterfall** -- `waterfall/page.tsx` with `pageSlug="waterfall"`
- **Projects** -- `projects/page.tsx` with `pageSlug="projects"`

To add education to a new page: create a content file in `src/content/education/`, register it in `index.ts`, and drop `<EducationButton pageSlug="your-slug" />` into the page header.

## Dependencies

| Package             | Purpose                                    |
|---------------------|--------------------------------------------|
| `react-markdown`    | Markdown-to-React rendering                |
| `remark-gfm`       | GitHub Flavored Markdown (tables, etc.)    |
| `framer-motion`     | Drawer slide/fade animations               |
| `lucide-react`      | `BookOpen` and `X` icons                   |
| `@/lib/utils` (`cn`)| Tailwind class merging utility             |
