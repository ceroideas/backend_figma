import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createCycleStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  yearColors: [
    tokens.colors.series.blue,
    tokens.colors.series.teal,
    tokens.colors.series.amber,
  ],
  yearLineWidth: 2,
  averageBarFill: tokens.colors.series.cyan,
  averageBarOpacity: 0.18,
  legendFontSize: 11,
  legendFontFamily: tokens.fonts.ui,
  legendColor: tokens.colors.textSecondary,
  } as const;
}

export const cycleStyles = createCycleStyles();

