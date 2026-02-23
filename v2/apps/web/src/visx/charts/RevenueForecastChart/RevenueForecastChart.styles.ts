import { tokens as defaultTokens, withAlpha } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createRevenueForecastStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { ...chartTheme.margin, top: 44 },

  /* ── lines ─────────────────────────────────────────────────────────── */
  historyLine: tokens.colors.series.blue,
  historyLineWidth: 2.5,

  medianLine: tokens.colors.series.blue,
  medianLineWidth: 2,
  medianLineDash: '6,4',

  /* ── confidence bands — Economist dark-blue layered opacity ──────── */
  band3Fill: withAlpha(tokens.colors.series.blue, 0.06),
  band2Fill: withAlpha(tokens.colors.series.blue, 0.14),
  band1Fill: withAlpha(tokens.colors.series.blue, 0.24),

  /* ── forecast divider ──────────────────────────────────────────────── */
  forecastDividerStroke: tokens.colors.textMuted,
  forecastDividerDash: '6,4',
  forecastDividerWidth: 1,

  /* ── dots ──────────────────────────────────────────────────────────── */
  dotRadius: 0,
  dotStroke: tokens.colors.surface,
  dotStrokeWidth: 0,

  /* ── gradient under history line ───────────────────────────────────── */
  historyGradientFrom: tokens.colors.series.blue,
  historyGradientFromOpacity: 0.10,
  historyGradientTo: tokens.colors.series.blue,
  historyGradientToOpacity: 0.01,
} as const;
}

export const revenueForecastStyles = createRevenueForecastStyles();
