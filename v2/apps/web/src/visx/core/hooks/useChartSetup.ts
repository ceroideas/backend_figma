import { useMemo, useId } from 'react';
import type { CSSProperties } from 'react';
import { useTheme } from '../theme/ThemeContext';
import { getTooltipStyles } from '../theme/tooltipStyles';
import { deepMerge } from '../utils/deepMerge';
import type { ThemeTokens, ChartThemeConfig } from '../theme/themeTypes';

/**
 * Options for the `useChartSetup` hook.
 * @template S The shape of the styles object returned by `createStyles`.
 */
export interface ChartSetupOptions<S> {
  createStyles: (tokens: ThemeTokens, chartTheme: ChartThemeConfig) => S;
  createMotion?: (overrides: Record<string, unknown>) => Record<string, unknown>;
  styleOverrides?: Record<string, unknown>;
  motionOverrides?: Record<string, unknown>;
}

/**
 * Return value of `useChartSetup`.
 * @template S The shape of the merged styles object.
 */
export interface ChartSetupResult<S> {
  tokens: ThemeTokens;
  chartTheme: ChartThemeConfig;
  mergedStyles: S;
  motionResult: Record<string, unknown> | null;
  tooltipStyle: CSSProperties;
  uid: string;
}

/**
 * Central setup hook for all chart components. Replaces manual `useTheme()` + `deepMerge()` + `useId()`.
 *
 * Provides:
 * - Theme tokens and chart theme from context
 * - Merged styles (base styles from factory + user overrides via `deepMerge`)
 * - Motion result (from motion factory + user overrides)
 * - Tooltip CSS styles derived from current theme
 * - Unique ID for SVG `<defs>` (gradients, clip paths)
 *
 * @example
 * ```tsx
 * const { mergedStyles: s, motionResult, tooltipStyle, uid } = useChartSetup({
 *   createStyles: createBarStyles,
 *   createMotion: createBarChartMotion,
 *   styleOverrides,
 *   motionOverrides,
 * });
 * ```
 */
export function useChartSetup<S>(options: ChartSetupOptions<S>): ChartSetupResult<S> {
  const { createStyles, createMotion, styleOverrides, motionOverrides } = options;
  const { tokens, chartTheme } = useTheme();

  const baseStyles = useMemo(
    () => createStyles(tokens, chartTheme),
    [tokens, chartTheme, createStyles],
  );

  const motionResult = useMemo(
    () => (createMotion ? createMotion(motionOverrides ?? {}) : null),
    [createMotion, motionOverrides],
  );

  const uid = useId();

  const mergedStyles = useMemo(
    () => (styleOverrides ? deepMerge(baseStyles as Record<string, unknown>, styleOverrides) as S : baseStyles),
    [baseStyles, styleOverrides],
  );

  const tooltipStyle = useMemo(
    () => getTooltipStyles(chartTheme),
    [chartTheme],
  );

  return { tokens, chartTheme, mergedStyles, motionResult, tooltipStyle, uid };
}
