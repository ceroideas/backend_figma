import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createBulletStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 48, bottom: 40, left: 160 },
  ranges: {
    backgrounds: [tokens.colors.borderLight, tokens.colors.border, tokens.colors.border],
  },
  actual: {
    fill: tokens.colors.series.blue,
    borderRadius: 0,
  },
  target: {
    stroke: tokens.colors.textPrimary,
    strokeWidth: 2,
  },
} as const;
}

export const bulletStyles = createBulletStyles();
