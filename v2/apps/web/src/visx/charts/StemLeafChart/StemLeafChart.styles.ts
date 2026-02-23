import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createStemLeafStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: {
    top: 32,
    right: 20,
    bottom: 24,
    left: 20,
  },
  stem: {
    fontSize: 14,
    fontFamily: tokens.fonts.mono,
    fill: tokens.colors.series.blue,
    fontWeight: 700,
  },
  leaf: {
    fontSize: 14,
    fontFamily: tokens.fonts.mono,
    fill: tokens.colors.textPrimary,
    fontWeight: 400,
  },
  divider: {
    stroke: tokens.colors.series.blue,
    strokeWidth: 1.5,
  },
  header: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textMuted,
  },
  rowHeight: 28,
  stemColumnWidth: 40,
  leafCharWidth: 14,
  } as const;
}

export const stemLeafStyles = createStemLeafStyles();

