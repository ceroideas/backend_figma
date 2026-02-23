/**
 * @core/prebuilt — Pre-built Excel chart types.
 *
 * Usage:
 *   import { XlChart, XlBarClustered } from '@core/prebuilt';
 *
 *   <XlChart type="xlBarClustered" data={rows} width={600} height={400} />
 *   <XlBarClustered data={rows} width={600} height={400} />
 */

// Factory component
export { XlChart } from './XlChart';

// Types
export type {
  XlChartType,
  XlChartProps,
  RendererConfig,
  BarConfig,
  LineConfig,
  AreaConfig,
  PieConfig,
  ScatterConfig,
  StockConfig,
  ComboConfig,
  StatConfig,
  MiscConfig,
  StackMode,
  TrendType,
  CartesianData,
  CartesianSeries,
  PieSlice,
  ScatterPoint,
  OHLCBar,
} from './types';

// Registry
export { REGISTRY, XL_CHART_TYPES, getConfig, getRendererName } from './registry';

// Data utilities
export { mapToCartesian, mapToPie, mapToScatter, mapToOHLC, analyzeColumns } from './data/mapData';
export { computeStacks, computeStacked100, getStackMax } from './data/stackUtils';
export { getSampleData } from './data/sampleData';

// Named convenience exports (all 60 types)
export {
  // Bar/Column
  XlColumnClustered, XlColumnStacked, XlColumnStacked100,
  XlColumnClusteredEx, XlColumnStackedEx, XlColumnStacked100Ex,
  XlBarClustered, XlBarStacked, XlBarStacked100,
  XlBarClusteredEx, XlBarStackedEx, XlBarStacked100Ex,
  // Line
  XlLine, XlLineMarkers,
  XlLineStacked, XlLineMarkersStacked,
  XlLineStacked100, XlLineMarkersStacked100,
  XlLineEx, XlLineStackedEx, XlLineStacked100Ex, XlLineMarkersStackedEx,
  // Area
  XlArea, XlAreaStacked, XlAreaStacked100,
  XlAreaEx, XlAreaStackedEx, XlAreaStacked100Ex,
  // Pie/Doughnut
  XlPie, XlPieExploded, XlPieEx,
  XlPieOfPie, XlBarOfPie,
  XlDoughnut, XlDoughnutExploded, XlDoughnutEx,
  // Scatter/Bubble
  XlXYScatter, XlXYScatterLines, XlXYScatterLinesNoMarkers,
  XlXYScatterSmooth, XlXYScatterSmoothNoMarkers,
  XlXYScatterEx, XlBubble, XlBubbleEx,
  // Stock
  XlStockHLC, XlStockOHLC, XlStockVHLC, XlStockVOHLC,
  // Combo
  XlCombo, XlComboColumnClusteredLine,
  XlComboColumnClusteredLineSecondaryAxis,
  XlComboAreaStackedColumnClustered,
  // Statistical
  XlBoxwhisker, XlHistogram, XlPareto,
  // Misc
  XlRadar, XlTreemap, XlSunburst, XlWaterfall, XlFunnel,
} from './exports';

// Meta entries for showcase
export { XL_CHART_META } from './meta';
