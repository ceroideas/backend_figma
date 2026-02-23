import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';
import type { EntityKey } from './AreaBumpChart.data';

export function createAreaBumpStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 100, bottom: 40, left: 100 },
  series: {
    netflix: {
      color: tokens.colors.series.blue,
      label: 'Netflix',
    },
    disney: {
      color: tokens.colors.series.teal,
      label: 'Disney+',
    },
    hbo: {
      color: tokens.colors.series.emerald,
      label: 'HBO Max',
    },
    amazon: {
      color: tokens.colors.series.amber,
      label: 'Amazon Prime',
    },
    apple: {
      color: tokens.colors.series.violet,
      label: 'Apple TV+',
    },
  } satisfies Record<EntityKey, { color: string; label: string }>,
  stream: {
    fillOpacity: 0.75,
    strokeOpacity: 1,
    strokeWidth: 1,
  },
  label: {
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
    color: tokens.colors.textPrimary,
    offset: 12,
  },
} as const;
}

export const areaBumpStyles = createAreaBumpStyles();
