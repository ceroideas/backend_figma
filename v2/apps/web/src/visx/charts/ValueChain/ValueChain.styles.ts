import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

/** Linearly interpolate between two hex colors */
function lerpColor(a: string, b: string, t: number): string {
  const ah = a.replace('#', ''), bh = b.replace('#', '');
  const ar = parseInt(ah.slice(0, 2), 16), ag = parseInt(ah.slice(2, 4), 16), ab = parseInt(ah.slice(4, 6), 16);
  const br = parseInt(bh.slice(0, 2), 16), bg = parseInt(bh.slice(2, 4), 16), bb = parseInt(bh.slice(4, 6), 16);
  const r = Math.round(ar + (br - ar) * t), g = Math.round(ag + (bg - ag) * t), bl = Math.round(ab + (bb - ab) * t);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${bl.toString(16).padStart(2, '0')}`;
}

export function createValueChainStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  /** 5-step gradient from blue to teal series tokens — fully theme-aware */
  const chevronColors = [
    tokens.colors.series.blue,
    lerpColor(tokens.colors.series.blue, tokens.colors.series.teal, 0.25),
    lerpColor(tokens.colors.series.blue, tokens.colors.series.teal, 0.50),
    lerpColor(tokens.colors.series.blue, tokens.colors.series.teal, 0.75),
    tokens.colors.series.teal,
  ];
  return {
  ...chartTheme,
  chevronColors,
  supportFill: tokens.colors.series.cyan,
  supportFillOpacity: 0.75,
  primaryLabel: {
    fill: tokens.colors.surface,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  primaryValue: {
    fill: tokens.colors.surface,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400,
    opacity: 0.9,
  },
  supportLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  supportValue: {
    fill: tokens.colors.textSecondary,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400,
  },
  marginLabel: {
    fill: tokens.colors.series.emerald,
    fontSize: 14,
    fontFamily: tokens.fonts.ui,
    fontWeight: 700,
  },
  marginArrow: {
    stroke: tokens.colors.series.emerald,
    strokeWidth: 2,
  },
  gap: 4,
  } as const;
}

export const valueChainStyles = createValueChainStyles();

