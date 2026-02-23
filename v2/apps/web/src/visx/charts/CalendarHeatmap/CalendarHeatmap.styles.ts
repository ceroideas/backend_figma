import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createCalendarHeatmapStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 28, right: 16, bottom: 44, left: 32 },

  /** 5-level color scale: empty, then light-to-dark teal tones */
  colorLevels: [
    tokens.colors.borderLight,       // 0: empty / no activity
    tokens.colors.series.green,      // 1-3: lightest teal
    tokens.colors.series.green,      // 4-6: medium teal (#76c0c1)
    tokens.colors.series.cyan,       // 7-9: darker teal-gray (#6794a7)
    tokens.colors.series.blue,       // 10+: darkest (#014d64)
  ] as string[],

  cellGap: 2,
  cellRadius: 1,

  monthLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500 as const,
  },

  dayLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400 as const,
  },

  legend: {
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    textColor: tokens.colors.textMuted,
  },
} as const;
}

export const calendarHeatmapStyles = createCalendarHeatmapStyles();
