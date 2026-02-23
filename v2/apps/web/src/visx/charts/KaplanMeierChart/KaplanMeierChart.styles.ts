import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createKaplanMeierStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 24, bottom: 48, left: 56 },
  groupColors: {
    Treatment: tokens.colors.series.blue,
    Control: tokens.colors.series.red,
  } as Record<string, string>,
  lineWidth: 2.5,
  censorTick: {
    length: 8,
    strokeWidth: 2,
  },
  label: {
    fill: tokens.colors.textSecondary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  legend: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    textColor: tokens.colors.textSecondary,
    dotSize: 10,
    gap: 20,
  },
  } as const;
}

export const kaplanMeierStyles = createKaplanMeierStyles();

