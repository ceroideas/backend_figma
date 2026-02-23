import { tokens as defaultTokens } from '@core/theme/tokens';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';

/** Blend a hex color toward white by a given amount (0 = original, 1 = white). */
function lighten(hex: string, amount: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const lr = Math.round(r + (255 - r) * amount);
  const lg = Math.round(g + (255 - g) * amount);
  const lb = Math.round(b + (255 - b) * amount);
  return `#${lr.toString(16).padStart(2, '0')}${lg.toString(16).padStart(2, '0')}${lb.toString(16).padStart(2, '0')}`;
}

export function createScorecardStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 28, bottom: 24, left: 28 },
  gap: 20,
  quadrantPadding: { top: 14, right: 16, bottom: 14, left: 16 },
  headerHeight: 32,
  barHeight: 10,
  barBackground: tokens.colors.borderLight,
  barRadius: 5,
  targetMarkerSize: 6,
  targetMarkerColor: tokens.colors.textPrimary,
  kpiLabel: {
    fontSize: 11.5,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textSecondary,
    fontWeight: 400,
  },
  valueLabel: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  percentLabel: {
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  headerLabel: {
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
    fill: tokens.colors.surface,
    letterSpacing: 0.3,
  },
  perspectiveColors: {
    financial: tokens.colors.series.blue,
    customer: tokens.colors.series.emerald,
    process: tokens.colors.series.amber,
    learning: tokens.colors.series.violet,
  } as Record<string, string>,
  perspectiveColorsLight: {
    financial: lighten(tokens.colors.series.blue, 0.88),
    customer: lighten(tokens.colors.series.emerald, 0.88),
    process: lighten(tokens.colors.series.amber, 0.88),
    learning: lighten(tokens.colors.series.violet, 0.88),
  } as Record<string, string>,
  statusBadge: {
    met: { bg: lighten(tokens.colors.positive, 0.85), fill: tokens.colors.positive },
    close: { bg: lighten(tokens.colors.warning, 0.85), fill: tokens.colors.warning },
    miss: { bg: lighten(tokens.colors.negative, 0.85), fill: tokens.colors.negative },
  },
  positive: tokens.colors.positive,
  negative: tokens.colors.negative,
  warning: tokens.colors.warning,
  quadrantBorder: tokens.colors.borderLight,
  quadrantRadius: 6,
  cardBackground: tokens.colors.surface,
  centerScore: {
    fontSize: 28,
    fontFamily: tokens.fonts.ui,
    fontWeight: 700,
    fill: tokens.colors.textPrimary,
  },
  centerLabel: {
    fontSize: 9.5,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
    fill: tokens.colors.textMuted,
    letterSpacing: 0.8,
  },
  } as const;
}

export const scorecardStyles = createScorecardStyles();

