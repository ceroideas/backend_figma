import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createGreeksHeatmapStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 20, bottom: 60, left: 56 },
  colorRange: [tokens.colors.series.red, tokens.colors.surfaceAlt, tokens.colors.series.blue] as [string, string, string],
  cellRadius: 2,
  cellPadding: 3,
  cellValueLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  rowLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400,
  },
  colLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400,
  },
  atmHighlight: {
    stroke: tokens.colors.series.amber,
    strokeWidth: 2,
    strokeDasharray: '4,3',
  },
  legendLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
  },
  } as const;
}

export const greeksHeatmapStyles = createGreeksHeatmapStyles();
