import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createMagicNumberStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 56, bottom: 40, left: 56 },
  arrBar: {
    fill: tokens.colors.series.blue,
    opacity: 0.85,
    borderRadius: 0,
  },
  smBar: {
    fill: tokens.colors.border,
    opacity: 0.5,
    borderRadius: 0,
  },
  magicLine: {
    stroke: tokens.colors.series.amber,
    strokeWidth: 2.5,
  },
  magicDot: {
    fill: tokens.colors.series.amber,
    radius: 4,
    stroke: tokens.colors.surface,
    strokeWidth: 2,
  },
  goodLine: {
    stroke: tokens.colors.series.emerald,
    strokeWidth: 1,
    strokeDasharray: '6,4',
  },
  excellentLine: {
    stroke: tokens.colors.series.teal,
    strokeWidth: 1,
    strokeDasharray: '6,4',
  },
  refLabel: {
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  annotation: {
    fill: tokens.colors.textPrimary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 700,
  },
  leftAxis: {
    color: tokens.colors.series.blue,
  },
  rightAxis: {
    color: tokens.colors.series.amber,
  },
  legend: {
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    textColor: tokens.colors.textSecondary,
    dotSize: 8,
    gap: 16,
  },
  } as const;
}

export const magicNumberStyles = createMagicNumberStyles();
