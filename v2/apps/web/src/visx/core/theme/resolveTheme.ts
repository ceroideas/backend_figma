/**
 * Shared theme resolution — single source of truth for building
 * a complete theme from the economist base + overrides.
 *
 * Used by both ThemeContext (runtime) and themeRegistry (static).
 */

import { tokens as economistTokens, seriesPalette as economistPalette } from './tokens';
import { chartTheme as economistChartTheme } from './chartTheme';
import { midnightTokens, midnightChartTheme } from './themes/midnight';
import { corporateTokens, corporateChartTheme } from './themes/corporate';
import { warmTokens, warmChartTheme } from './themes/warm';
import { pastelTokens, pastelChartTheme } from './themes/pastel';
import { vibrantTokens, vibrantChartTheme } from './themes/vibrant';
import { oceanTokens, oceanChartTheme } from './themes/ocean';
import { monochromeTokens, monochromeChartTheme } from './themes/monochrome';
import { deepMerge } from '../utils/deepMerge';
import type { ThemeName, ThemeTokens, ChartThemeConfig } from './themeTypes';

export interface ResolvedTheme {
  tokens: ThemeTokens;
  chartTheme: ChartThemeConfig;
  seriesPalette: string[];
}

const THEME_OVERRIDES: Record<string, { tokens: Record<string, unknown>; chartTheme: Record<string, unknown> }> = {
  midnight:   { tokens: midnightTokens,   chartTheme: midnightChartTheme },
  corporate:  { tokens: corporateTokens,  chartTheme: corporateChartTheme },
  warm:       { tokens: warmTokens,       chartTheme: warmChartTheme },
  pastel:     { tokens: pastelTokens,     chartTheme: pastelChartTheme },
  vibrant:    { tokens: vibrantTokens,    chartTheme: vibrantChartTheme },
  ocean:      { tokens: oceanTokens,      chartTheme: oceanChartTheme },
  monochrome: { tokens: monochromeTokens, chartTheme: monochromeChartTheme },
};

export function resolveTheme(name: ThemeName): ResolvedTheme {
  const overrides = THEME_OVERRIDES[name];
  let resolved: ResolvedTheme;
  if (overrides) {
    const tokens = deepMerge(economistTokens, overrides.tokens) as ThemeTokens;
    const chartTheme = deepMerge(economistChartTheme, overrides.chartTheme) as ChartThemeConfig;
    const seriesPalette = Object.values(tokens.colors.series);
    resolved = { tokens, chartTheme, seriesPalette };
  } else {
    resolved = {
      tokens: economistTokens,
      chartTheme: economistChartTheme,
      seriesPalette: economistPalette,
    };
  }

  if (import.meta.env?.DEV) {
    const { tokens, chartTheme } = resolved;
    if (!tokens.colors?.series) console.warn(`[resolveTheme] Theme "${name}" missing tokens.colors.series`);
    if (!tokens.fonts?.ui) console.warn(`[resolveTheme] Theme "${name}" missing tokens.fonts.ui`);
    if (!chartTheme.axis) console.warn(`[resolveTheme] Theme "${name}" missing chartTheme.axis`);
    if (!chartTheme.grid) console.warn(`[resolveTheme] Theme "${name}" missing chartTheme.grid`);
  }

  return resolved;
}
