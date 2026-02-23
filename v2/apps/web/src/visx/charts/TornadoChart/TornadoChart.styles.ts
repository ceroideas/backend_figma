import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createTornadoStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { ...chartTheme.margin, left: 120, right: 40, top: 24, bottom: 40 },
    bar: {
      positiveColor: tokens.colors.series.blue,
      negativeColor: tokens.colors.series.red,
      barRadius: 2,
      barOpacity: 0.9,
      hoverOpacity: 1,
    },
    centerLine: {
      stroke: tokens.colors.textMuted,
      strokeWidth: 1,
      strokeDasharray: '4,3',
    },
    label: {
      color: tokens.colors.textPrimary,
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
    },
  } as const;
}

export const tornadoStyles = createTornadoStyles();
