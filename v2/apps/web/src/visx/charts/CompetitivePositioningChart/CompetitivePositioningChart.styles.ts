import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createCompetitivePosStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { top: 24, right: 24, bottom: 48, left: 56 },
    bubble: {
      minRadius: 10,
      maxRadius: 38,
      competitorFill: tokens.colors.series.blue,
      competitorStroke: tokens.colors.series.blue,
      ownFill: tokens.colors.series.red,
      ownStroke: tokens.colors.series.red,
      fillOpacity: 0.18,
      strokeWidth: 2,
      ownStrokeWidth: 3,
    },
    nameLabel: {
      fontSize: 10,
      fontFamily: tokens.fonts.ui,
      fill: tokens.colors.textPrimary,
      fontWeight: 600,
    },
    quadrantLabel: {
      fontSize: 13,
      fontFamily: tokens.fonts.ui,
      fill: tokens.colors.textMuted,
      fontWeight: 700,
      opacity: 0.18,
    },
    crosshair: {
      stroke: tokens.colors.textMuted,
      strokeWidth: 1,
      strokeDasharray: '4 3',
      opacity: 0.3,
    },
  } as const;
}

export const competitivePosStyles = createCompetitivePosStyles();
