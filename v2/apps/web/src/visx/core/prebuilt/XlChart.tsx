/**
 * XlChart — factory component that dispatches to the correct renderer.
 */
import React, { lazy, Suspense, useMemo } from 'react';
import type { XlChartProps, RendererProps, ChartMargin } from './types';
import { getConfig } from './registry';
import { seriesPalette } from '../theme/tokens';

/* ── Lazy renderer imports ─────────────────────────────────── */

const BarRenderer = lazy(() => import('./renderers/BarRenderer'));
const LineRenderer = lazy(() => import('./renderers/LineRenderer'));
const AreaRenderer = lazy(() => import('./renderers/AreaRenderer'));
const PieRenderer = lazy(() => import('./renderers/PieRenderer'));
const ScatterRenderer = lazy(() => import('./renderers/ScatterRenderer'));
const StockRenderer = lazy(() => import('./renderers/StockRenderer'));
const ComboRenderer = lazy(() => import('./renderers/ComboRenderer'));
const StatRenderer = lazy(() => import('./renderers/StatRenderer'));
const MiscRenderer = lazy(() => import('./renderers/MiscRenderer'));

const RENDERERS: Record<string, React.LazyExoticComponent<React.ComponentType<RendererProps>>> = {
  bar: BarRenderer,
  line: LineRenderer,
  area: AreaRenderer,
  pie: PieRenderer,
  scatter: ScatterRenderer,
  stock: StockRenderer,
  combo: ComboRenderer,
  stat: StatRenderer,
  misc: MiscRenderer,
};

const DEFAULT_MARGIN: ChartMargin = { top: 20, right: 20, bottom: 40, left: 50 };

export function XlChart({
  type,
  data,
  width,
  height,
  animate = true,
  margin: marginProp,
  title,
  subtitle,
  showLegend,
  legendPosition = 'bottom',
  showDataLabels = false,
  showGrid = true,
  xAxisTitle,
  yAxisTitle,
  valueFormat = 'auto',
  trendline,
  referenceLines,
  zoomable,
  palette,
  styleOverrides,
  motionOverrides,
  columnMapping,
  onReady,
}: XlChartProps) {
  const config = getConfig(type);
  const margin = useMemo<ChartMargin>(
    () => ({ ...DEFAULT_MARGIN, ...marginProp }),
    [marginProp],
  );

  // Auto-detect showLegend from data shape
  const effectiveLegend = showLegend ?? (
    config.renderer === 'pie' ||
    config.renderer === 'misc' ||
    data.length > 0 && Object.keys(data[0]).filter(k => typeof data[0][k] === 'number').length > 1
  );

  // Override zoomable from config if not explicitly set
  const effectiveZoomable = zoomable ?? ('zoomable' in config ? (config as { zoomable: boolean }).zoomable : false);

  const effectivePalette = palette ?? seriesPalette;

  const Renderer = RENDERERS[config.renderer];
  if (!Renderer) return null;

  const rendererProps: RendererProps = {
    config: effectiveZoomable && 'zoomable' in config
      ? { ...config, zoomable: effectiveZoomable } as typeof config
      : config,
    data,
    width,
    height,
    animate,
    margin,
    title,
    subtitle,
    showLegend: effectiveLegend,
    legendPosition,
    showDataLabels,
    showGrid,
    xAxisTitle,
    yAxisTitle,
    valueFormat,
    trendline,
    referenceLines,
    palette: effectivePalette,
    styleOverrides,
    motionOverrides,
    columnMapping,
    onReady,
  };

  return (
    <Suspense fallback={null}>
      <Renderer {...rendererProps} />
    </Suspense>
  );
}
