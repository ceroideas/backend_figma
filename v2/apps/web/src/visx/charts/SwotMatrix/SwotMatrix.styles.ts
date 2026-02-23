import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createSwotStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  quadrants: {
    strengths: { fill: tokens.colors.series.emerald, label: 'Strengths' },
    weaknesses: { fill: tokens.colors.series.red, label: 'Weaknesses' },
    opportunities: { fill: tokens.colors.series.blue, label: 'Opportunities' },
    threats: { fill: tokens.colors.series.amber, label: 'Threats' },
  },
  fillOpacity: 0.08,
  header: {
    fontSize: 14,
    fontWeight: 700,
    fontFamily: tokens.fonts.ui,
  },
  item: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textSecondary,
    lineHeight: 16,
  },
  gap: 4,
  borderRadius: 4,
  } as const;
}

export const swotStyles = createSwotStyles();

