import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createTreemapStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  groupColors: {
    Frontend: tokens.colors.series.blue,
    Backend: tokens.colors.series.teal,
    Database: tokens.colors.series.green,
    DevOps: tokens.colors.series.amber,
  } as Record<string, string>,
  padding: 2,
  textColor: tokens.colors.surface,
  fontSize: 12,
  fontFamily: tokens.fonts.ui,
  fontWeight: 600,
} as const;
}

export const treemapStyles = createTreemapStyles();
