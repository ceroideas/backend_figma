import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createCustomerJourneyStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    node: { strokeWidth: 1, stroke: tokens.colors.border, rx: 2 },
    nodeColors: [tokens.colors.series.blue, tokens.colors.series.teal, tokens.colors.series.cyan, tokens.colors.series.green, tokens.colors.series.emerald],
    link: { fillOpacity: 0.35, stroke: 'none' },
    label: { fontSize: 11, fill: tokens.colors.textPrimary, fontFamily: tokens.fonts.ui, fontWeight: 600 },
    valueLabel: { fontSize: 10, fill: tokens.colors.textSecondary },
    nodeWidth: 18,
    nodePadding: 14,
  } as const;
}

export const customerJourneyStyles = createCustomerJourneyStyles();
