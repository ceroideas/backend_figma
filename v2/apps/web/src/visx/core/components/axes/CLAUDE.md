# axes/ — Smart Auto-Truncating Axis System

Wraps visx `AxisBottom`, `AxisLeft`, and `AxisRight` with automatic label truncation, overflow tooltips, and axis titles. This is the standard axis rendering layer — all Cartesian charts should use these via `CartesianFrame` with `useSmartAxis={true}`.

## Architecture

```
User data → tickFormat → formatted string → SmartTickLabel → truncateLabel() → rendered text
                                                   ↓ (if truncated)
                                            onShowTooltip → AxisLabelTooltip (HTML div)
```

### Truncation Pipeline

1. **Width calculation**: `SmartAxisBottom` computes available width per tick:
   - `effectiveNumTicks = numTicks ?? Math.max(2, Math.floor(innerWidth / 80))`
   - `maxLabelWidthPx = (innerWidth / effectiveNumTicks) - labelGapPx`
   - For Left/Right axes: `maxLabelWidthPx = marginLeft/marginRight - 12`

2. **Binary-search truncation** (`truncateLabel` in `axisLabelUtils.ts`):
   - Measures full text width via `@visx/text` `getStringWidth()` (SVG-based measurement)
   - If fits → return as-is
   - If not → binary search for longest prefix that fits with `...` (Unicode ellipsis `\u2026`) appended
   - SSR fallback: estimates width as `text.length * fontSize * 0.6`

3. **Tooltip on hover**: Truncated labels get `pointerEvents: 'auto'` and `cursor: 'help'`. On mouseEnter, they fire `onShowTooltip(fullText, x, y)` which the parent passes to `AxisLabelTooltip`.

4. **Non-truncated labels**: Get `pointerEvents: 'none'` so they never steal interactions from chart elements beneath them.

## Files

| File | Purpose |
|------|---------|
| `SmartAxisBottom.tsx` | Bottom X-axis with auto-truncation and optional title |
| `SmartAxisLeft.tsx` | Left Y-axis with auto-truncation and optional title |
| `SmartAxisRight.tsx` | Right Y-axis (dual-axis charts) with auto-truncation and optional title |
| `SmartTickLabel.tsx` | The tick label component — truncates text, renders with `@visx/text`, handles tooltip events |
| `AxisTitle.tsx` | Positioned axis title text (bottom/left/right) |
| `AxisLabelTooltip.tsx` | HTML tooltip rendered outside SVG for truncated labels |
| `axisLabelUtils.ts` | Measurement and truncation functions |
| `axisDefaults.ts` | Timing and threshold constants |

## SmartAxis Props

All three SmartAxis components extend visx `SharedAxisProps<Scale>`. Additional props:

| Prop | SmartAxisBottom | SmartAxisLeft | SmartAxisRight |
|------|:-:|:-:|:-:|
| `innerWidth` | required | optional (for title) | optional (for title) |
| `innerHeight` | optional (for title) | optional (for title) | optional (for title) |
| `marginLeft` | - | required | - |
| `marginRight` | - | - | required |
| `title` | optional | optional | optional |
| `titleProps` | optional | optional | optional |
| `maxLabelLength` | optional | optional | optional |
| `onLabelTooltip` | optional | optional | optional |

All visx axis props (`scale`, `numTicks`, `tickValues`, `tickFormat`, `hideAxisLine`, `hideTicks`, `tickLabelProps`, etc.) pass through via `...axisProps` spread.

### How props flow

```
SmartAxisBottom props
  ├─ innerWidth, title, titleProps, maxLabelLength, onLabelTooltip  → handled internally
  ├─ numTicks → auto-calculated if not provided: max(2, floor(innerWidth/80))
  ├─ tickLabelProps → if object, font info extracted for truncation; passed through to visx
  └─ ...axisProps → spread directly onto visx AxisBottom (includes hideAxisLine, hideTicks, scale, etc.)
```

### Custom tickLabelProps behavior

If `tickLabelProps` is provided:
- **As object**: Font info (fontSize, fontFamily) extracted for truncation measurement, then the full object is passed through to visx
- **As function**: Cannot extract font info, so falls back to `chartTheme.axis` defaults for measurement

The custom `tickComponent` (SmartTickLabel) always overrides the visual rendering regardless.

## SmartTickLabel

Memoized component (`React.memo`) that renders a single tick label.

**Key behavior:**
- Uses `@visx/text` `<Text>` component for rendering
- `fontVariantNumeric: 'tabular-nums'` prevents layout shift on numeric labels
- Truncated: `pointerEvents: 'auto'`, `cursor: 'help'`, fires tooltip callbacks
- Not truncated: `pointerEvents: 'none'`, no tooltip callbacks

## AxisTitle

Renders a rotated/positioned `<Text>` element for axis titles. Positioning by axis type:

| Axis | X | Y | Rotation |
|------|---|---|----------|
| `bottom` | `innerWidth / 2` | `innerHeight + 50` | none |
| `left` | `-marginLeft + 4` | `innerHeight / 2` | -90deg |
| `right` | `innerWidth + marginRight - 4` | `innerHeight / 2` | 90deg |

## AxisLabelTooltip

HTML div rendered **outside** the SVG (after `</svg>` in the DOM). Uses CSS transitions, not Framer Motion.

**Animation model:**
- Enter: 150ms ease-out fade + translate (4px upward slide)
- Exit: 100ms ease-out
- Warm window: 300ms after close, next tooltip skips enter delay
- `prefers-reduced-motion`: Disables all transitions via injected `<style>` tag

**Z-index:** 300 (fixed scale: tooltips = 300)

**Positioning:** Uses CSS `transform: translate(-50%, -100%)` — avoids layout shift, centers above the label.

## axisLabelUtils.ts — Functions

### `measureLabel(text: string, font: FontStyle): number`
SVG-based pixel width measurement. Falls back to `text.length * fontSize * 0.6` during SSR.

### `truncateLabel(text: string, maxWidthPx: number, font: FontStyle): TruncateResult`
Binary search for longest prefix that fits. Returns `{ text: string, isTruncated: boolean }`.

Edge cases:
- `maxWidthPx <= 0` → returns `{ text: '...', isTruncated: true }`
- Full text fits → returns `{ text, isTruncated: false }`
- Nothing fits → returns `{ text: '...', isTruncated: true }`

### `computeMaxLabelWidth(innerWidth: number, numTicks: number): number`
Available px per bottom-axis tick: `(innerWidth / numTicks) - 4`.

### `computeMaxLeftLabelWidth(marginLeft: number): number`
Available px for left/right axis labels: `marginLeft - 12`.

### `estimateAxisMargin(labels: string[], font: FontStyle, padding?: number): number`
Measures all labels, returns the margin needed to fit the widest one without truncation. Useful for charts that want dynamic margins.

## axisDefaults.ts — Constants

```ts
{
  minPxPerTick: 40,         // Minimum pixels per tick before truncation
  maxLabelLength: 20,       // Fallback max character count
  labelGapPx: 4,            // Padding between adjacent tick labels
  ssrCharWidthRatio: 0.6,   // Approximate char width as fraction of fontSize for SSR
  tooltipEnterDelay: 200,   // ms before tooltip appears on first hover
  tooltipEnterDuration: 150, // ms fade-in
  tooltipExitDuration: 100,  // ms fade-out
  tooltipWarmWindow: 300,    // ms after close — sequential tooltips skip delay
}
```

## Usage with CartesianFrame

The standard usage path — don't use SmartAxis directly unless you have a split-panel or custom layout:

```tsx
import { CartesianFrame } from '@core/components';
import { AxisLabelTooltip, useAxisLabelTooltip } from '@core/components';

function MyChart({ width, height, margin, ... }) {
  const { axisTooltip, onLabelTooltip } = useAxisLabelTooltip();

  return (
    <div style={{ position: 'relative' }}>
      <CartesianFrame
        width={width} height={height} margin={margin}
        xScale={xScale} yScale={yScale}
        axis={mergedStyles.axis} grid={mergedStyles.grid}
        useSmartAxis                // ← enables SmartAxis
        onLabelTooltip={onLabelTooltip}
        numTicksX={8}
        tickFormatX={formatDate as (v: unknown) => string}
        tickFormatY={formatValue as (v: unknown) => string}
      >
        {/* chart content */}
      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />
    </div>
  );
}
```

## Direct SmartAxis Usage (advanced)

For split panels, custom layouts, or extra axes not supported by CartesianFrame:

```tsx
import { SmartAxisBottom, SmartAxisRight } from '@core/components';

// Inside SVG <Group>:
<SmartAxisBottom
  top={innerHeight}
  scale={xScale}
  innerWidth={innerWidth}
  numTicks={6}
  tickFormat={formatDate}
  title="Date"
  onLabelTooltip={onLabelTooltip}
  hideAxisLine
  hideTicks
/>

<SmartAxisRight
  left={innerWidth}
  scale={yScaleRight}
  marginRight={margin.right}
  numTicks={5}
  tickFormat={formatPercent}
  hideAxisLine
  hideTicks
/>
```

## Known Patterns Across Charts

- Most Cartesian charts use CartesianFrame with `useSmartAxis`
- **3 charts** use raw visx axes directly: SmallMultiples (custom cell layout), GanttChart and DealTimelineChart (need AxisTop, which SmartAxis doesn't support yet)
- **AxisTop is not yet implemented** as a SmartAxis variant — charts needing top axes must use visx `AxisTop` directly


<claude-mem-context>
# Recent Activity

<!-- This section is auto-generated by claude-mem. Edit content outside the tags. -->

*No recent activity*
</claude-mem-context>