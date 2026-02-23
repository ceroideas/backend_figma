import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';
import type { CurveKey } from './KanoModel.data';

export function createKanoStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 40, right: 60, bottom: 50, left: 60 },
  curves: {
    mustBe: {
      color: tokens.colors.series.red,
      label: 'Must-be',
    },
    performance: {
      color: tokens.colors.series.blue,
      label: 'Performance',
    },
    delighter: {
      color: tokens.colors.series.emerald,
      label: 'Delighter',
    },
  } satisfies Record<CurveKey, { color: string; label: string }>,
  strokeWidth: 2.5,
  crosshair: {
    stroke: tokens.colors.textMuted,
    strokeWidth: 1,
    strokeDasharray: '6,4',
  },
  axisLabel: {
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textSecondary,
    fontWeight: 600,
  },
  curveLabel: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  quadrantLabel: {
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textMuted,
    opacity: 0.45,
    fontWeight: 500,
  },
  } as const;
}

export const kanoStyles = createKanoStyles();

