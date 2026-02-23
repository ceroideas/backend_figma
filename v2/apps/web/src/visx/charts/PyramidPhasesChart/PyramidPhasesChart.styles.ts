import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createPyramidPhasesStyles(
  tokens: ThemeTokens = defaultTokens,
  chartTheme: ChartThemeConfig = defaultChartTheme,
) {
  return {
    ...chartTheme,
    pyramid: {
      // Green graduation: light at top → dark at bottom (matching Minto-style)
      tierColors: [
        tokens.colors.series.green,
        tokens.colors.series.emerald,
        tokens.colors.series.teal,
        tokens.colors.series.blue,
        tokens.colors.series.blue,
      ],
      edgeColor: tokens.colors.surface,
      edgeWidth: 1.5,
      gap: 5,
      topWidthFraction: 0.22,
      // 3D depth offset — subtle rightward + upward shift
      depthDx: 14,
      depthDy: 8,
      // How much darker/lighter the side faces are (opacity multipliers)
      topFaceOpacity: 0.55,
      sideFaceOpacity: 0.72,
      frontFaceOpacity: 0.92,
      hoverOpacity: 1,
      // Icon circles
      iconRadius: 17,
      iconBgOpacity: 0.28,
      iconStrokeOpacity: 0.45,
      iconGlyphOpacity: 0.72,
      iconBg: tokens.colors.surface,
      iconStroke: tokens.colors.surface,
      iconGlyphColor: tokens.colors.textPrimary,
    },
    label: {
      titleColor: tokens.colors.textPrimary,
      titleSize: 13,
      titleWeight: 700,
      descColor: tokens.colors.textSecondary,
      descSize: 10.5,
      descWeight: 400,
      font: tokens.fonts.ui,
      connectorColor: tokens.colors.border,
      connectorWidth: 1,
      connectorDash: '4,3',
      dotRadius: 2.5,
    },
  } as const;
}

export const pyramidPhasesStyles = createPyramidPhasesStyles();
