import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createConfusionStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 60, right: 20, bottom: 20, left: 80 },
  lowColor: tokens.colors.surfaceAlt,
  highColor: tokens.colors.series.blue,
  cellPadding: 2,
  axisLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  headerLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  valueText: {
    fillLight: tokens.colors.surface,
    fillDark: tokens.colors.textPrimary,
    fontSize: 13,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  } as const;
}

export const confusionStyles = createConfusionStyles();

