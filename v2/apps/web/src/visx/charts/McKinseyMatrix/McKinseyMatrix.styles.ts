import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';
import type { Attractiveness, Strength } from './McKinseyMatrix.data';

export type ZoneType = 'invest' | 'hold' | 'harvest';

/**
 * Diagonal zone mapping for the 3x3 McKinsey/GE matrix:
 *   - invest  (green):  High+Strong, High+Average, Medium+Strong
 *   - hold    (amber):  High+Weak, Medium+Average, Low+Strong
 *   - harvest (red):    Medium+Weak, Low+Average, Low+Weak
 */
export const zoneMap: Record<`${Attractiveness}-${Strength}`, ZoneType> = {
  'High-Strong': 'invest',
  'High-Average': 'invest',
  'Medium-Strong': 'invest',
  'High-Weak': 'hold',
  'Medium-Average': 'hold',
  'Low-Strong': 'hold',
  'Medium-Weak': 'harvest',
  'Low-Average': 'harvest',
  'Low-Weak': 'harvest',
};

export const zoneFillOpacity = 0.15;

export function getZoneColors(tokens: ThemeTokens = defaultTokens): Record<ZoneType, string> {
  return {
    invest: tokens.colors.series.emerald,
    hold: tokens.colors.series.amber,
    harvest: tokens.colors.series.red,
  };
}

/** Default zone colors for backward compatibility */
export const zoneColors: Record<ZoneType, string> = getZoneColors();

export function createMckinseyStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 32, right: 24, bottom: 48, left: 56 },
  cell: {
    strokeColor: tokens.colors.border,
    strokeWidth: 1,
    radius: 2,
  },
  bubble: {
    fillOpacity: 0.75,
    stroke: tokens.colors.surface,
    strokeWidth: 2,
    minRadius: 12,
    maxRadius: 40,
  },
  cellLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500 as const,
  },
  unitLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600 as const,
  },
  axisLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600 as const,
  },
  tickLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500 as const,
  },
  legend: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    textColor: tokens.colors.textSecondary,
    dotSize: 10,
    gap: 24,
  },
  } as const;
}

export const mckinseyStyles = createMckinseyStyles();

