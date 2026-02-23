import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createMultiStepFunnelStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { top: 16, right: 20, bottom: 16, left: 20 },
    stage: { stroke: tokens.colors.surface, strokeWidth: 2 },
    stageColors: [tokens.colors.series.blue, tokens.colors.series.teal, tokens.colors.series.cyan, tokens.colors.series.green, tokens.colors.series.emerald],
    label: { fontSize: 13, fontWeight: 600 as const, fill: tokens.colors.surface, fontFamily: tokens.fonts.ui },
    countLabel: { fontSize: 11, fill: tokens.colors.textSecondary, fontFamily: tokens.fonts.ui },
    conversionLabel: { fontSize: 10, fill: tokens.colors.textMuted, fontFamily: tokens.fonts.ui },
    timeLabel: { fontSize: 10, fill: tokens.colors.series.amber, fontFamily: tokens.fonts.ui },
    gapHeight: 2,
  } as const;
}

export const multiStepFunnelStyles = createMultiStepFunnelStyles();
