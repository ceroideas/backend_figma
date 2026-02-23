import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createSynergyBridgeStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { top: 36, right: 20, bottom: 56, left: 56 },
    bar: {
      standaloneColor: tokens.colors.series.blue,
      synergyColor: tokens.colors.series.emerald,
      costColor: tokens.colors.series.red,
      combinedColor: tokens.colors.series.blue,
      borderRadius: 0,
      opacity: 0.9,
    },
    connector: {
      stroke: tokens.colors.border,
      strokeDasharray: '3,3',
      strokeWidth: 1,
    },
    label: {
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      valueColor: tokens.colors.textPrimary,
      npvColor: tokens.colors.textMuted,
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

export const synergyBridgeStyles = createSynergyBridgeStyles();
