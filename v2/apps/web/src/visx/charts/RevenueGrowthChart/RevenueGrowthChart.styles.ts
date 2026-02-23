import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createRevenueGrowthStyles(
  tokens: ThemeTokens = defaultTokens,
  chartTheme: ChartThemeConfig = defaultChartTheme,
) {
  return {
    ...chartTheme,
    margin: { top: 32, right: 24, bottom: 56, left: 56 },
    series: {
      OpenAI: {
        label: 'OpenAI',
        color: tokens.colors.series.red,
        bandColor: tokens.colors.series.pink,
      },
      Anthropic: {
        label: 'Anthropic',
        color: tokens.colors.series.violet,
        bandColor: tokens.colors.series.violet,
      },
    } as Record<string, { label: string; color: string; bandColor: string }>,
    dot: {
      radius: 5,
      strokeWidth: 2,
      hoverRadius: 7,
    },
    trendLine: {
      strokeWidth: 2,
      dashArray: '6,4',
    },
    band: {
      opacity: 0.18,
    },
    annotation: {
      fontSize: 12,
      fontWeight: 600,
      color: tokens.colors.textPrimary,
    },
    yAxisTitle: {
      text: 'Annualized revenue (USD)',
      fontSize: 12,
      fontWeight: 600,
      color: tokens.colors.textSecondary,
    },
  } as const;
}

export const revenueGrowthStyles = createRevenueGrowthStyles();
