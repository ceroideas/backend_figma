/**
 * Theme Registry — centralized theme metadata with resolved colors.
 * Uses shared resolveTheme so the cookbook always reflects the current source of truth.
 */

import { resolveTheme } from './resolveTheme';
import type { ThemeName, ThemeTokens, ChartThemeConfig } from './themeTypes';

export interface ThemeRegistryEntry {
  id: ThemeName;
  name: string;
  desc: string;
  tokens: ThemeTokens;
  chartTheme: ChartThemeConfig;
  seriesPalette: string[];
}

/** Display names and descriptions — curated, but colors are resolved dynamically */
const THEME_INFO: { id: ThemeName; name: string; desc: string }[] = [
  { id: 'economist',  name: 'Economist',  desc: 'The default — Economist-inspired palette with signature red accent and editorial colors.' },
  { id: 'midnight',   name: 'Midnight',   desc: 'Dark theme — lifted blues and greens on deep navy backgrounds for low-light dashboards.' },
  { id: 'corporate',  name: 'Corporate',  desc: 'Clean Bloomberg/McKinsey aesthetic — navy/steel blues and neutral grays.' },
  { id: 'warm',       name: 'Warm',       desc: 'Earth tones — terracotta, forest, and amber accents on cream-tinted backgrounds.' },
  { id: 'pastel',     name: 'Pastel',     desc: 'Soft muted tones with lavender accent — gentle, calming visualizations.' },
  { id: 'vibrant',    name: 'Vibrant',    desc: 'Bold saturated primaries — high-contrast, energetic, attention-grabbing.' },
  { id: 'ocean',      name: 'Ocean',      desc: 'Teals, deep blues, and sea greens — cool, nature-inspired palette.' },
  { id: 'monochrome', name: 'Monochrome', desc: 'Pure grayscale — distraction-free, focuses attention on data shapes.' },
];

export const THEME_REGISTRY: ThemeRegistryEntry[] = THEME_INFO.map((info) => {
  const resolved = resolveTheme(info.id);
  return { ...info, ...resolved };
});
