import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createRetentionCurveStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    line: { strokeWidth: 2.5 },
    dot: { r: 3, strokeWidth: 1.5, stroke: tokens.colors.surface },
    halfLifeLine: { stroke: tokens.colors.textMuted, strokeWidth: 1, strokeDasharray: '4,3' },
    seriesColors: [tokens.colors.series.blue, tokens.colors.series.teal, tokens.colors.series.red, tokens.colors.series.amber],
  } as const;
}

export const retentionCurveStyles = createRetentionCurveStyles();
