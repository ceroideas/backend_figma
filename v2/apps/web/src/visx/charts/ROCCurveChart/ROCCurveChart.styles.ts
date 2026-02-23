import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createRocStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  curveColor: tokens.colors.series.blue,
  curveWidth: 2.5,
  areaFill: tokens.colors.series.blue,
  areaOpacity: 0.12,
  diagonalColor: tokens.colors.textMuted,
  diagonalWidth: 1,
  diagonalDash: '6 3',
  aucLabelFontSize: 14,
  aucLabelFontFamily: tokens.fonts.ui,
  aucLabelColor: tokens.colors.textPrimary,
  aucValueFontSize: 22,
  aucValueFontWeight: 700,
  } as const;
}

export const rocStyles = createRocStyles();

