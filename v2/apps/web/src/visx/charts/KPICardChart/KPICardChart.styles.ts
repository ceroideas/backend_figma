import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createKPICardStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 16, right: 16, bottom: 16, left: 16 },
  card: {
    bg: tokens.colors.surface,
    stroke: tokens.colors.borderLight,
    strokeWidth: 1,
    rx: tokens.radii.md,
    padding: 14,
  },
  kpiValue: {
    fill: tokens.colors.textPrimary,
    fontSize: 22,
    fontFamily: tokens.fonts.ui,
    fontWeight: 700,
  },
  kpiLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  delta: {
    positive: tokens.colors.positive,
    negative: tokens.colors.negative,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  sparkline: {
    stroke: tokens.colors.series.blue,
    strokeWidth: 1.5,
    opacity: 0.7,
  },
  targetBar: {
    trackFill: tokens.colors.borderLight,
    progressFill: tokens.colors.series.teal,
    height: 3,
    rx: 1.5,
  },
  } as const;
}

export const kpiCardStyles = createKPICardStyles();
