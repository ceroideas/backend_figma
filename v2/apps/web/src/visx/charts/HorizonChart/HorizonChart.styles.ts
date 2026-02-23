import { tokens as defaultTokens, withAlpha } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createHorizonStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,

  /** 3 positive bands: light -> medium -> dark blue */
  positiveBands: [
    withAlpha(tokens.colors.series.blue, 0.2),
    withAlpha(tokens.colors.series.blue, 0.5),
    withAlpha(tokens.colors.series.blue, 0.9),
  ] as const,

  /** 3 negative bands: light -> medium -> dark red */
  negativeBands: [
    withAlpha(tokens.colors.series.red, 0.2),
    withAlpha(tokens.colors.series.red, 0.5),
    withAlpha(tokens.colors.series.red, 0.9),
  ] as const,

  rowGap: 4,
  labelColor: tokens.colors.textPrimary,
  labelFontSize: 11,
  labelFontFamily: tokens.fonts.ui,
} as const;
}

export const horizonStyles = createHorizonStyles();
