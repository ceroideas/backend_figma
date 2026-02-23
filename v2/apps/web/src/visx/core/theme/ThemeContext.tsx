import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { tokens as economistTokens, seriesPalette as economistPalette } from './tokens';
import { chartTheme as economistChartTheme } from './chartTheme';
import { resolveTheme } from './resolveTheme';
import type { ThemeName, ThemeTokens, ChartThemeConfig } from './themeTypes';

interface ThemeContextValue {
  themeName: ThemeName;
  tokens: ThemeTokens;
  chartTheme: ChartThemeConfig;
  seriesPalette: string[];
  setTheme: (name: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = 'visx-theme';
const DEFAULT_THEME: ThemeName = 'ocean';

const VALID_THEMES: readonly ThemeName[] = [
  'economist', 'midnight', 'corporate', 'warm', 'pastel', 'vibrant', 'ocean', 'monochrome',
] as const;

function readStoredTheme(): ThemeName | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && VALID_THEMES.includes(stored as ThemeName)) return stored as ThemeName;
  } catch (e) {
    if (import.meta.env?.DEV) console.debug('[ThemeContext] localStorage read failed:', e);
  }
  return null;
}

// Theme resolution delegated to shared resolveTheme module

interface ThemeProviderProps {
  children: React.ReactNode;
  initialTheme?: ThemeName;
}

export function ThemeProvider({ children, initialTheme }: ThemeProviderProps) {
  // Always start with a deterministic theme so server and client agree during hydration.
  // After mount, sync from localStorage if a saved preference exists.
  const [themeName, setThemeName] = useState<ThemeName>(initialTheme ?? DEFAULT_THEME);

  useEffect(() => {
    if (initialTheme) return; // explicit prop takes priority
    const stored = readStoredTheme();
    if (stored && stored !== themeName) setThemeName(stored);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const setTheme = useCallback((name: ThemeName) => {
    setThemeName(name);
    try { localStorage.setItem(STORAGE_KEY, name); } catch (e) {
      if (import.meta.env?.DEV) console.debug('[ThemeContext] localStorage write failed:', e);
    }
    // Update data-theme attribute for CSS layer
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', name);
    }
  }, []);

  const value = useMemo<ThemeContextValue>(() => {
    const { tokens, chartTheme, seriesPalette } = resolveTheme(themeName);
    return { themeName, tokens, chartTheme, seriesPalette, setTheme };
  }, [themeName, setTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** All valid theme names, exported for use by UI components */
export const THEME_NAMES = VALID_THEMES;

/**
 * Access the current theme. Falls back to economist defaults when used
 * outside ThemeProvider (e.g. in embed routes or tests).
 */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (ctx) return ctx;
  // Fallback for usage outside provider — returns static economist values
  return {
    themeName: 'economist',
    tokens: economistTokens,
    chartTheme: economistChartTheme,
    seriesPalette: economistPalette,
    setTheme: () => {},
  };
}
