import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createRuleOf40Styles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { top: 24, right: 24, bottom: 48, left: 56 },
    dot: {
      defaultColor: tokens.colors.series.cyan,
      ownColor: tokens.colors.series.blue,
      radius: 6,
      ownRadius: 8,
      opacity: 0.85,
      stroke: tokens.colors.surface,
      strokeWidth: 1.5,
      ownStrokeWidth: 2.5,
    },
    ruleLine: {
      stroke: tokens.colors.textMuted,
      strokeWidth: 1.5,
      strokeDasharray: '6,4',
    },
    passRegion: {
      fill: tokens.colors.series.emerald,
      opacity: 0.06,
    },
    failRegion: {
      fill: tokens.colors.series.red,
      opacity: 0.06,
    },
    zeroLine: {
      stroke: tokens.colors.border,
      strokeWidth: 1,
    },
    label: {
      fill: tokens.colors.textSecondary,
      fontSize: 10,
      fontFamily: tokens.fonts.ui,
      fontWeight: 500,
    },
    ruleLabel: {
      fill: tokens.colors.textMuted,
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      fontWeight: 600,
    },
  } as const;
}

export const ruleOf40Styles = createRuleOf40Styles();
