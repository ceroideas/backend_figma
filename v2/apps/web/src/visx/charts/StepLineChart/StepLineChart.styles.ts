import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createStepLineStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  lineColor: tokens.colors.series.blue,
  lineWidth: 2.5,
  dotRadius: 4,
  dotFill: tokens.colors.series.blue,
  dotStroke: tokens.colors.surface,
  dotStrokeWidth: 2,
  } as const;
}

export const stepLineStyles = createStepLineStyles();

