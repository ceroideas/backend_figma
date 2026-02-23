import type { tokens } from './tokens';
import type { chartTheme } from './chartTheme';

/** Shape of the design-token object (mirrors `tokens` in tokens.ts) */
export type ThemeTokens = typeof tokens;

/** Shape of the chart-theme object (mirrors `chartTheme` in chartTheme.ts) */
export type ChartThemeConfig = typeof chartTheme;

/** Available theme names */
export type ThemeName = 'economist' | 'midnight' | 'corporate' | 'warm' | 'pastel' | 'vibrant' | 'ocean' | 'monochrome';

/** Full theme bundle passed through context */
export interface Theme {
  name: ThemeName;
  tokens: ThemeTokens;
  chartTheme: ChartThemeConfig;
}
