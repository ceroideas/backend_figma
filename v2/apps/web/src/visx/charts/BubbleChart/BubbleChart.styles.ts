import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export type ContinentKey = 'Africa' | 'Americas' | 'Asia' | 'Europe' | 'Oceania';

export function createBubbleStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  continents: {
    Africa: {
      color: tokens.colors.series.orange,
      label: 'Africa',
    },
    Americas: {
      color: tokens.colors.series.blue,
      label: 'Americas',
    },
    Asia: {
      color: tokens.colors.series.teal,
      label: 'Asia',
    },
    Europe: {
      color: tokens.colors.series.green,
      label: 'Europe',
    },
    Oceania: {
      color: tokens.colors.series.violet,
      label: 'Oceania',
    },
  } satisfies Record<ContinentKey, { color: string; label: string }>,
  bubble: {
    opacity: 0.7,
    minRadius: 6,
    maxRadius: 40,
    stroke: tokens.colors.surface,
    strokeWidth: 1.5,
  },
  label: {
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textPrimary,
    minRadiusForLabel: 18,
  },
  legend: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    textColor: tokens.colors.textSecondary,
    dotSize: 8,
    gap: 20,
  },
} as const;
}

export const bubbleStyles = createBubbleStyles();
