import { tokens as defaultTokens, withAlpha } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createLifecycleStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,

  // Area gradient (blue series)
  gradientFrom: tokens.colors.series.blue,
  gradientFromOpacity: 0.25,
  gradientTo: tokens.colors.series.blue,
  gradientToOpacity: 0.03,
  lineColor: tokens.colors.series.blue,
  lineWidth: 2.5,

  // Stage band background colors at 0.08 opacity (derived from series tokens)
  stageColors: [
    withAlpha(tokens.colors.series.teal, 0.08),    // Introduction
    withAlpha(tokens.colors.series.emerald, 0.08),  // Growth
    withAlpha(tokens.colors.series.blue, 0.08),     // Maturity
    withAlpha(tokens.colors.series.red, 0.08),      // Decline
  ] as const,

  // Dashed boundary lines
  boundaryStroke: tokens.colors.textMuted,
  boundaryStrokeWidth: 1,
  boundaryDash: '6,4',

  // Stage labels
  stageLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  } as const;
}

export const lifecycleStyles = createLifecycleStyles();

