import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createUnitStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 20, bottom: 24, left: 140 },
  categoryColors: [
    tokens.colors.series.emerald,
    tokens.colors.series.teal,
    tokens.colors.series.amber,
    tokens.colors.series.violet,
  ] as string[],
  unitGap: 4,
  unitCornerRadius: 2,
  unitOpacity: 0.9,
  rowLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  countLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400,
  },
  } as const;
}

export const unitStyles = createUnitStyles();

