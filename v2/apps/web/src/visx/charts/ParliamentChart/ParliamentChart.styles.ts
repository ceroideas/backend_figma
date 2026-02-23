import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

/**
 * Maps each party index to a series token key so that colors
 * are resolved dynamically from the active theme.
 */
export const partySeriesKeys: (keyof ThemeTokens['colors']['series'])[] = [
  'blue', 'teal', 'emerald', 'amber', 'red',
];

export function createParliamentStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 16, right: 16, bottom: 44, left: 16 },
  seatRadius: 5,
  seatOpacity: 0.9,
  /** Party colors resolved from tokens (same order as partyData) */
  partyColors: partySeriesKeys.map((key) => tokens.colors.series[key]),
  legendLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  totalLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 18,
    fontFamily: tokens.fonts.ui,
    fontWeight: 700,
  },
  totalSub: {
    fill: tokens.colors.textMuted,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400,
  },
  } as const;
}

export const parliamentStyles = createParliamentStyles();

