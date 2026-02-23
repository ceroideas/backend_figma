import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createRaincloudStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: {
    top: 24,
    right: 24,
    bottom: 40,
    left: 110,
  },
  groupColors: [
    tokens.colors.series.blue,
    tokens.colors.series.teal,
    tokens.colors.series.emerald,
  ],
  density: {
    opacity: 0.3,
    strokeWidth: 1.5,
  },
  box: {
    height: 8,
    strokeWidth: 1.5,
    medianStrokeWidth: 2,
    whiskerWidth: 1,
  },
  strip: {
    radius: 2.5,
    opacity: 0.6,
    jitterRange: 12,
  },
  } as const;
}

export const raincloudStyles = createRaincloudStyles();

