import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createPolarAreaStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  // Generate a 12-stop sequential scale from light to dark using the blue series color with opacity
  const blueBase = tokens.colors.series.blue;
  const sequentialBlueScale = Array.from({ length: 12 }, (_, i) => {
    const opacity = Math.round((((i + 1) / 12) * 0.95 + 0.05) * 100) / 100;
    return `${blueBase}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`;
  });

  return {
    ...chartTheme,
    sectorColors: sequentialBlueScale,
    sectorStroke: tokens.colors.surface,
    sectorStrokeWidth: 1,
    sectorFillOpacity: 0.8,
    guidelineStroke: tokens.colors.borderLight,
    guidelineStrokeWidth: 1,
    label: {
      fill: tokens.colors.textPrimary,
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      fontWeight: 500,
    },
  } as const;
}

export const polarAreaStyles = createPolarAreaStyles();
