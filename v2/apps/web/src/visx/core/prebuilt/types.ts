/**
 * XlChart type definitions — Excel-compatible chart type union and config interfaces.
 */
import type { RefObject } from 'react';
import type { ChartMargin, ExportRow } from '../types/chart';
export type { ChartMargin } from '../types/chart';

/* ── XlChartType union ─────────────────────────────────────── */

// Bar/Column family (12)
type BarTypes =
  | 'xlColumnClustered' | 'xlColumnStacked' | 'xlColumnStacked100'
  | 'xlColumnClusteredEx' | 'xlColumnStackedEx' | 'xlColumnStacked100Ex'
  | 'xlBarClustered' | 'xlBarStacked' | 'xlBarStacked100'
  | 'xlBarClusteredEx' | 'xlBarStackedEx' | 'xlBarStacked100Ex';

// Line family (10)
type LineTypes =
  | 'xlLine' | 'xlLineMarkers'
  | 'xlLineStacked' | 'xlLineMarkersStacked'
  | 'xlLineStacked100' | 'xlLineMarkersStacked100'
  | 'xlLineEx' | 'xlLineStackedEx' | 'xlLineStacked100Ex'
  | 'xlLineMarkersStackedEx';

// Area family (6)
type AreaTypes =
  | 'xlArea' | 'xlAreaStacked' | 'xlAreaStacked100'
  | 'xlAreaEx' | 'xlAreaStackedEx' | 'xlAreaStacked100Ex';

// Pie/Doughnut family (8)
type PieTypes =
  | 'xlPie' | 'xlPieExploded' | 'xlPieEx'
  | 'xlPieOfPie' | 'xlBarOfPie'
  | 'xlDoughnut' | 'xlDoughnutExploded' | 'xlDoughnutEx';

// Scatter/Bubble family (8)
type ScatterTypes =
  | 'xlXYScatter' | 'xlXYScatterLines' | 'xlXYScatterLinesNoMarkers'
  | 'xlXYScatterSmooth' | 'xlXYScatterSmoothNoMarkers'
  | 'xlXYScatterEx' | 'xlBubble' | 'xlBubbleEx';

// Stock family (4)
type StockTypes = 'xlStockHLC' | 'xlStockOHLC' | 'xlStockVHLC' | 'xlStockVOHLC';

// Combo family (4)
type ComboTypes =
  | 'xlCombo' | 'xlComboColumnClusteredLine'
  | 'xlComboColumnClusteredLineSecondaryAxis'
  | 'xlComboAreaStackedColumnClustered';

// Statistical family (3)
type StatTypes = 'xlBoxwhisker' | 'xlHistogram' | 'xlPareto';

// Misc family (5)
type MiscTypes = 'xlRadar' | 'xlTreemap' | 'xlSunburst' | 'xlWaterfall' | 'xlFunnel';

export type XlChartType =
  | BarTypes | LineTypes | AreaTypes | PieTypes | ScatterTypes
  | StockTypes | ComboTypes | StatTypes | MiscTypes;

/* ── Stack mode ────────────────────────────────────────────── */

export type StackMode = 'clustered' | 'stacked' | 'stacked100';

/* ── Trend type ────────────────────────────────────────────── */

export type TrendType = 'linear' | 'exponential' | 'polynomial' | 'movingAverage';

/* ── Renderer config discriminated union ───────────────────── */

export interface BarConfig {
  renderer: 'bar';
  orientation: 'vertical' | 'horizontal';
  stackMode: StackMode;
  zoomable: boolean;
}

export interface LineConfig {
  renderer: 'line';
  stackMode: StackMode | 'none';
  showMarkers: boolean;
  curve: 'monotoneX' | 'natural';
  zoomable: boolean;
}

export interface AreaConfig {
  renderer: 'area';
  stackMode: StackMode | 'none';
  curve: 'monotoneX' | 'natural';
  zoomable: boolean;
}

export interface PieConfig {
  renderer: 'pie';
  variant: 'pie' | 'doughnut' | 'pieOfPie' | 'barOfPie';
  exploded: boolean;
  innerRadiusRatio: number;
  zoomable: boolean;
}

export interface ScatterConfig {
  renderer: 'scatter';
  join: 'none' | 'straight' | 'smooth';
  showMarkers: boolean;
  sizeColumn: boolean;
  zoomable: boolean;
}

export interface StockConfig {
  renderer: 'stock';
  variant: 'hlc' | 'ohlc' | 'vhlc' | 'vohlc';
}

export interface ComboConfig {
  renderer: 'combo';
  dualAxis: boolean;
  defaultSplit: 'column-line' | 'area-column';
}

export interface StatConfig {
  renderer: 'stat';
  variant: 'boxwhisker' | 'histogram' | 'pareto';
}

export interface MiscConfig {
  renderer: 'misc';
  variant: 'radar' | 'treemap' | 'sunburst' | 'waterfall' | 'funnel';
}

export type RendererConfig =
  | BarConfig | LineConfig | AreaConfig | PieConfig | ScatterConfig
  | StockConfig | ComboConfig | StatConfig | MiscConfig;

/* ── Public API props ──────────────────────────────────────── */

export interface XlChartProps {
  type: XlChartType;
  data: ExportRow[];
  width: number;
  height: number;
  animate?: boolean;
  margin?: Partial<ChartMargin>;
  title?: string;
  subtitle?: string;
  showLegend?: boolean;
  legendPosition?: 'top' | 'bottom' | 'left' | 'right';
  showDataLabels?: boolean;
  showGrid?: boolean;
  xAxisTitle?: string;
  yAxisTitle?: string;
  valueFormat?: 'auto' | 'currency' | 'percent' | 'compact';
  trendline?: TrendType;
  referenceLines?: { value: number; axis: 'x' | 'y'; label?: string }[];
  zoomable?: boolean;
  palette?: string[];
  styleOverrides?: Record<string, unknown>;
  motionOverrides?: Record<string, unknown>;
  columnMapping?: Record<string, string>;
  onReady?: (ref: { svgRef: RefObject<SVGSVGElement | null>; getData: () => ExportRow[] }) => void;
}

/* ── Internal renderer props ───────────────────────────────── */

export interface CartesianSeries {
  key: string;
  label: string;
  values: (number | null)[];
}

export interface CartesianData {
  categories: string[];
  series: CartesianSeries[];
}

export interface PieSlice {
  label: string;
  value: number;
}

export interface ScatterPoint {
  x: number;
  y: number;
  size?: number;
  group?: string;
  label?: string;
}

export interface OHLCBar {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface StackedValue {
  y0: number;
  y1: number;
  value: number;
}

/** Series data after stacking computation */
export interface StackedSeries {
  key: string;
  label: string;
  stacks: StackedValue[];
}

/** Internal props passed to each renderer */
export interface RendererProps {
  config: RendererConfig;
  data: ExportRow[];
  width: number;
  height: number;
  animate: boolean;
  margin: ChartMargin;
  title?: string;
  subtitle?: string;
  showLegend: boolean;
  legendPosition: 'top' | 'bottom' | 'left' | 'right';
  showDataLabels: boolean;
  showGrid: boolean;
  xAxisTitle?: string;
  yAxisTitle?: string;
  valueFormat: 'auto' | 'currency' | 'percent' | 'compact';
  trendline?: TrendType;
  referenceLines?: { value: number; axis: 'x' | 'y'; label?: string }[];
  palette: string[];
  styleOverrides?: Record<string, unknown>;
  motionOverrides?: Record<string, unknown>;
  columnMapping?: Record<string, string>;
  onReady?: XlChartProps['onReady'];
}
