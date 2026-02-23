import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createDonutStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  sliceColors: Object.values(tokens.colors.series),
  innerRadiusRatio: 0.58,
  padAngle: 0.015,
  cornerRadius: 0,
  label: {
    fill: tokens.colors.surface,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  centerLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 22,
    fontFamily: tokens.fonts.ui,
    fontWeight: 700,
  },
  centerSub: {
    fill: tokens.colors.textMuted,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400,
  },
} as const;
}

export const donutStyles = createDonutStyles();
