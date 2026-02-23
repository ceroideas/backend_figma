import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createCoxcombStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 20, right: 20, bottom: 20, left: 20 },
  wedgeColors: Object.values(tokens.colors.series),
  wedgeOpacity: 0.85,
  wedgeStroke: tokens.colors.surface,
  wedgeStrokeWidth: 1.5,
  label: {
    fill: tokens.colors.textSecondary,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  } as const;
}

export const coxcombStyles = createCoxcombStyles();

