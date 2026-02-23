import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createStrategyMapStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { top: 20, right: 24, bottom: 20, left: 120 },
    laneColors: {
      financial: tokens.colors.series.blue,
      customer: tokens.colors.series.teal,
      process: tokens.colors.series.emerald,
      learning: tokens.colors.series.amber,
    },
    laneFillOpacity: 0.05,
    laneBorderOpacity: 0.2,
    laneLabel: {
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      fontWeight: 700,
      fill: tokens.colors.textSecondary,
    },
    node: {
      width: 90,
      height: 38,
      rx: 8,
      fillOpacity: 0.12,
      strokeWidth: 1.5,
    },
    nodeLabel: {
      fontSize: 9,
      fontFamily: tokens.fonts.ui,
      fontWeight: 600,
      fill: tokens.colors.textPrimary,
    },
    arrow: {
      stroke: tokens.colors.textMuted,
      strokeWidth: 1.2,
      opacity: 0.4,
      markerSize: 6,
    },
  } as const;
}

export const strategyMapStyles = createStrategyMapStyles();
