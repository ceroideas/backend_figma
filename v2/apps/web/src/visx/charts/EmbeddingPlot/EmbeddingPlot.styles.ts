import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createEmbeddingPlotStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    dot: { r: 3.5, fillOpacity: 0.7, strokeWidth: 0.5, stroke: tokens.colors.surface },
    hoverDot: { r: 6, fillOpacity: 1, strokeWidth: 2 },
    clusterColors: [
      tokens.colors.series.blue,
      tokens.colors.series.red,
      tokens.colors.series.green,
      tokens.colors.series.amber,
      tokens.colors.series.violet,
      tokens.colors.series.teal,
      tokens.colors.series.orange,
      tokens.colors.series.pink,
    ] as readonly string[],
  } as const;
}

export const embeddingPlotStyles = createEmbeddingPlotStyles();
