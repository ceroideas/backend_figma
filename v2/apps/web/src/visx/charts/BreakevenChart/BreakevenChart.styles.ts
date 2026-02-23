import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createBreakevenStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 20, bottom: 44, left: 56 },
  revenueLine: {
    stroke: tokens.colors.series.blue,
    strokeWidth: 2.5,
  },
  totalCostLine: {
    stroke: tokens.colors.series.teal,
    strokeWidth: 2.5,
  },
  fixedCostLine: {
    stroke: tokens.colors.textMuted,
    strokeWidth: 1.5,
    strokeDasharray: '6,4',
  },
  profitZone: {
    fill: tokens.colors.series.emerald,
    opacity: 0.12,
  },
  lossZone: {
    fill: tokens.colors.series.red,
    opacity: 0.10,
  },
  breakevenDot: {
    fill: tokens.colors.series.amber,
    radius: 5,
    stroke: tokens.colors.surface,
    strokeWidth: 2,
  },
  breakevenLine: {
    stroke: tokens.colors.series.amber,
    strokeDasharray: '4,3',
    strokeWidth: 1,
  },
  annotation: {
    fill: tokens.colors.textPrimary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  legendLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
  },
  } as const;
}

export const breakevenStyles = createBreakevenStyles();
