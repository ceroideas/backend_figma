import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createAdoptionStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,

  /* ── Segment fills — one per adopter category ────────────────────── */
  segmentColors: {
    innovators:    tokens.colors.series.violet,
    earlyAdopters: tokens.colors.series.blue,
    earlyMajority: tokens.colors.series.teal,
    lateMajority:  tokens.colors.series.green,
    laggards:      tokens.colors.series.cyan,
  } as Record<string, string>,

  fillOpacity: 0.7,

  /* ── Boundary lines ──────────────────────────────────────────────── */
  boundaryStroke: tokens.colors.textMuted,
  boundaryStrokeWidth: 1,
  boundaryDash: '4,4',

  /* ── Labels ──────────────────────────────────────────────────────── */
  labelFontSize: 11,
  labelColor: tokens.colors.textPrimary,
  labelFontFamily: tokens.fonts.ui,
  percentageFontSize: 10,
  percentageColor: tokens.colors.textSecondary,
  } as const;
}

export const adoptionStyles = createAdoptionStyles();

