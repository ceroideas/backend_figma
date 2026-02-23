import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createScurveStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { top: 40, right: 24, bottom: 44, left: 56 },
    curve: {
      stroke: tokens.colors.series.blue,
      strokeWidth: 2.5,
      fill: 'none',
    },
    phaseFill: {
      opacity: 0.06,
      colors: [
        tokens.colors.series.blue,
        tokens.colors.series.teal,
        tokens.colors.series.cyan,
        tokens.colors.series.green,
        tokens.colors.series.amber,
      ],
    },
    phaseLine: {
      stroke: tokens.colors.textMuted,
      strokeWidth: 1,
      strokeDasharray: '4 3',
      opacity: 0.5,
    },
    phaseLabel: {
      fontSize: 10,
      fontFamily: tokens.fonts.ui,
      fill: tokens.colors.textSecondary,
      fontWeight: 600,
    },
    dot: {
      fill: tokens.colors.series.blue,
      r: 3,
    },
  } as const;
}

export const scurveStyles = createScurveStyles();
