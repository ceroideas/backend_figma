import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createDecisionTreeStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { top: 36, right: 56, bottom: 20, left: 56 },
    decision: {
      size: 28,
      fill: tokens.colors.series.blue,
      stroke: tokens.colors.series.blue,
      strokeWidth: 2,
      fillOpacity: 0.12,
    },
    chance: {
      r: 18,
      fill: tokens.colors.series.amber,
      stroke: tokens.colors.series.amber,
      strokeWidth: 2,
      fillOpacity: 0.12,
    },
    outcome: {
      width: 72,
      height: 30,
      rx: 4,
      strokeWidth: 2,
    },
    outcomeColors: {
      positive: tokens.colors.series.emerald,
      neutral: tokens.colors.series.cyan,
      negative: tokens.colors.series.red,
    },
    link: {
      stroke: tokens.colors.textMuted,
      strokeWidth: 1.5,
      opacity: 0.6,
    },
    nodeLabel: {
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      fill: tokens.colors.textPrimary,
      fontWeight: 600,
    },
    branchLabel: {
      fontSize: 10,
      fontFamily: tokens.fonts.ui,
      fill: tokens.colors.textSecondary,
      fontWeight: 500,
    },
    probabilityLabel: {
      fontSize: 9,
      fontFamily: tokens.fonts.ui,
      fill: tokens.colors.textMuted,
      fontWeight: 600,
    },
    evLabel: {
      fontSize: 10,
      fontFamily: tokens.fonts.ui,
      fill: tokens.colors.series.blue,
      fontWeight: 700,
    },
  } as const;
}

export const decisionTreeStyles = createDecisionTreeStyles();
