import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createDCFSensitivityStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 48, right: 20, bottom: 24, left: 72 },
  colorRange: [tokens.colors.surfaceAlt, tokens.colors.series.blue] as [string, string],
  cellRadius: 2,
  cellPadding: 3,
  baseCaseBorder: {
    stroke: tokens.colors.series.amber,
    strokeWidth: 2.5,
    strokeDasharray: '',
  },
  cellValue: {
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  headerLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  axisTitle: {
    fill: tokens.colors.textPrimary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  } as const;
}

export const dcfSensitivityStyles = createDCFSensitivityStyles();
