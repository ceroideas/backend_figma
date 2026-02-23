import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createVennStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 24, bottom: 24, left: 24 },
  circleColors: [
    tokens.colors.series.blue,
    tokens.colors.series.teal,
    tokens.colors.series.emerald,
  ],
  circleFillOpacity: 0.3,
  circleStrokeWidth: 2,
  circleStrokeOpacity: 0.6,
  setLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 13,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  countLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  } as const;
}

export const vennStyles = createVennStyles();

