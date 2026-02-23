import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createScenarioCompareStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 28, right: 20, bottom: 44, left: 48 },
  bar: {
    bear: tokens.colors.series.red,
    base: tokens.colors.series.blue,
    bull: tokens.colors.series.emerald,
    borderRadius: 0,
    gap: 2,
    opacity: 0.9,
    hoverOpacity: 1,
  },
  valueLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 10,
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

export const scenarioCompareStyles = createScenarioCompareStyles();
