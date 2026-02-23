import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createPaybackPeriodStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 20, bottom: 44, left: 60 },
  negativeArea: {
    fill: tokens.colors.series.red,
    opacity: 0.15,
  },
  positiveArea: {
    fill: tokens.colors.series.emerald,
    opacity: 0.15,
  },
  line: {
    stroke: tokens.colors.series.blue,
    strokeWidth: 2.5,
  },
  breakevenLine: {
    stroke: tokens.colors.textMuted,
    strokeWidth: 1,
    strokeDasharray: '4,3',
  },
  paybackMarker: {
    stroke: tokens.colors.series.amber,
    strokeWidth: 1.5,
    strokeDasharray: '5,3',
    dotFill: tokens.colors.series.amber,
    dotRadius: 5,
    dotStroke: tokens.colors.surface,
    dotStrokeWidth: 2,
  },
  annotation: {
    fill: tokens.colors.textPrimary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
    bgFill: tokens.colors.surface,
    bgStroke: tokens.colors.series.amber,
    bgRx: 3,
    bgPadX: 8,
    bgPadY: 4,
  },
  legendLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
  },
  } as const;
}

export const paybackPeriodStyles = createPaybackPeriodStyles();
