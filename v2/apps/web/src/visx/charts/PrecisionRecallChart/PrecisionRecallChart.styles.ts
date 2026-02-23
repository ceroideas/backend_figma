import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createPrecisionRecallStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    line: { strokeWidth: 2.5 },
    areaOpacity: 0.1,
    baselineLine: { stroke: tokens.colors.textMuted, strokeWidth: 1, strokeDasharray: '4,3' },
    seriesColors: [tokens.colors.series.blue, tokens.colors.series.red, tokens.colors.series.teal] as readonly string[],
    dot: { r: 0 },
  } as const;
}

export const precisionRecallStyles = createPrecisionRecallStyles();
