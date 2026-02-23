/**
 * ChartMeta entries for all prebuilt XlChart types.
 * Enables showcase discovery and recommendation engine integration.
 */
import type { ChartMeta } from '../types/chartMeta';
import { XL_CHART_TYPES, getConfig } from './registry';
import { getSampleData } from './data/sampleData';
import type { XlChartType } from './types';

/** Human-readable labels for each chart type */
const LABELS: Record<XlChartType, { title: string; subtitle: string }> = {
  xlColumnClustered:    { title: 'Clustered Column', subtitle: 'Side-by-side vertical bars comparing categories across series' },
  xlColumnStacked:      { title: 'Stacked Column', subtitle: 'Vertical bars with cumulative stacking per category' },
  xlColumnStacked100:   { title: '100% Stacked Column', subtitle: 'Vertical bars normalized to 100% per category' },
  xlColumnClusteredEx:  { title: 'Clustered Column (Zoom)', subtitle: 'Zoomable clustered column chart' },
  xlColumnStackedEx:    { title: 'Stacked Column (Zoom)', subtitle: 'Zoomable stacked column chart' },
  xlColumnStacked100Ex: { title: '100% Stacked Column (Zoom)', subtitle: 'Zoomable 100% stacked column chart' },
  xlBarClustered:       { title: 'Clustered Bar', subtitle: 'Horizontal bars comparing categories across series' },
  xlBarStacked:         { title: 'Stacked Bar', subtitle: 'Horizontal bars with cumulative stacking' },
  xlBarStacked100:      { title: '100% Stacked Bar', subtitle: 'Horizontal bars normalized to 100%' },
  xlBarClusteredEx:     { title: 'Clustered Bar (Zoom)', subtitle: 'Zoomable clustered bar chart' },
  xlBarStackedEx:       { title: 'Stacked Bar (Zoom)', subtitle: 'Zoomable stacked bar chart' },
  xlBarStacked100Ex:    { title: '100% Stacked Bar (Zoom)', subtitle: 'Zoomable 100% stacked bar chart' },

  xlLine:                  { title: 'Line', subtitle: 'Simple line chart for trend visualization' },
  xlLineMarkers:           { title: 'Line with Markers', subtitle: 'Line chart with data point markers' },
  xlLineStacked:           { title: 'Stacked Line', subtitle: 'Lines with cumulative Y-axis stacking' },
  xlLineMarkersStacked:    { title: 'Stacked Line with Markers', subtitle: 'Stacked lines with visible data points' },
  xlLineStacked100:        { title: '100% Stacked Line', subtitle: 'Lines normalized to percentage totals' },
  xlLineMarkersStacked100: { title: '100% Stacked Line with Markers', subtitle: 'Percentage stacked lines with markers' },
  xlLineEx:                { title: 'Smooth Line (Zoom)', subtitle: 'Smooth curve with zoom support' },
  xlLineStackedEx:         { title: 'Stacked Line (Zoom)', subtitle: 'Zoomable stacked line chart' },
  xlLineStacked100Ex:      { title: '100% Stacked Line (Zoom)', subtitle: 'Zoomable percentage stacked line' },
  xlLineMarkersStackedEx:  { title: 'Stacked Line with Markers (Zoom)', subtitle: 'Zoomable stacked line with markers' },

  xlArea:             { title: 'Area', subtitle: 'Filled area below line for volume emphasis' },
  xlAreaStacked:      { title: 'Stacked Area', subtitle: 'Cumulative stacked areas showing part-to-whole over time' },
  xlAreaStacked100:   { title: '100% Stacked Area', subtitle: 'Areas normalized to 100% showing composition' },
  xlAreaEx:           { title: 'Area (Zoom)', subtitle: 'Zoomable smooth area chart' },
  xlAreaStackedEx:    { title: 'Stacked Area (Zoom)', subtitle: 'Zoomable stacked area chart' },
  xlAreaStacked100Ex: { title: '100% Stacked Area (Zoom)', subtitle: 'Zoomable percentage stacked area' },

  xlPie:              { title: 'Pie', subtitle: 'Classic pie chart showing proportions' },
  xlPieExploded:      { title: 'Exploded Pie', subtitle: 'Pie chart with separated slices for emphasis' },
  xlPieEx:            { title: 'Pie (Zoom)', subtitle: 'Zoomable pie chart' },
  xlPieOfPie:         { title: 'Pie of Pie', subtitle: 'Pie with breakout detail for small slices' },
  xlBarOfPie:         { title: 'Bar of Pie', subtitle: 'Pie with bar breakout for small slices' },
  xlDoughnut:         { title: 'Doughnut', subtitle: 'Donut chart with center cutout' },
  xlDoughnutExploded: { title: 'Exploded Doughnut', subtitle: 'Doughnut with separated arcs' },
  xlDoughnutEx:       { title: 'Doughnut (Zoom)', subtitle: 'Zoomable doughnut chart' },

  xlXYScatter:                { title: 'Scatter', subtitle: 'XY scatter plot for correlation analysis' },
  xlXYScatterLines:           { title: 'Scatter with Lines', subtitle: 'Connected scatter plot with straight lines' },
  xlXYScatterLinesNoMarkers:  { title: 'Scatter Lines (No Markers)', subtitle: 'Connected points without visible markers' },
  xlXYScatterSmooth:          { title: 'Smooth Scatter', subtitle: 'Scatter plot with smooth curve connections' },
  xlXYScatterSmoothNoMarkers: { title: 'Smooth Lines (No Markers)', subtitle: 'Smooth curves without data point markers' },
  xlXYScatterEx:              { title: 'Scatter (Zoom)', subtitle: 'Zoomable scatter plot' },
  xlBubble:                   { title: 'Bubble', subtitle: 'Bubble chart with size-mapped data dimension' },
  xlBubbleEx:                 { title: 'Bubble (Zoom)', subtitle: 'Zoomable bubble chart' },

  xlStockHLC:   { title: 'Stock HLC', subtitle: 'High-Low-Close stock price chart' },
  xlStockOHLC:  { title: 'Stock OHLC', subtitle: 'Open-High-Low-Close candlestick chart' },
  xlStockVHLC:  { title: 'Stock Volume HLC', subtitle: 'HLC with volume bars below' },
  xlStockVOHLC: { title: 'Stock Volume OHLC', subtitle: 'OHLC with volume bars below' },

  xlCombo:                                 { title: 'Combo', subtitle: 'Combined column and line chart' },
  xlComboColumnClusteredLine:              { title: 'Column + Line', subtitle: 'Clustered columns with trend line overlay' },
  xlComboColumnClusteredLineSecondaryAxis: { title: 'Dual Axis Combo', subtitle: 'Column + line on independent Y axes' },
  xlComboAreaStackedColumnClustered:       { title: 'Area + Column Combo', subtitle: 'Stacked area with column overlay' },

  xlBoxwhisker: { title: 'Box & Whisker', subtitle: 'Statistical distribution with quartiles' },
  xlHistogram:  { title: 'Histogram', subtitle: 'Frequency distribution of values' },
  xlPareto:     { title: 'Pareto', subtitle: 'Sorted bars with cumulative percentage line' },

  xlRadar:     { title: 'Radar', subtitle: 'Multi-axis radar/spider chart for comparison' },
  xlTreemap:   { title: 'Treemap', subtitle: 'Hierarchical data as nested rectangles' },
  xlSunburst:  { title: 'Sunburst', subtitle: 'Hierarchical data as concentric rings' },
  xlWaterfall: { title: 'Waterfall', subtitle: 'Running total showing incremental changes' },
  xlFunnel:    { title: 'Funnel', subtitle: 'Progressive reduction through stages' },
};

/** Map renderer to ChartCategory */
function toCategory(type: XlChartType): ChartMeta['category'] {
  const cfg = getConfig(type);
  switch (cfg.renderer) {
    case 'bar': return 'bar-chart';
    case 'line': return 'line-chart';
    case 'area': return 'area-chart';
    case 'pie': return 'pie-chart';
    case 'scatter': return 'scatter-plot';
    case 'stock': return 'line-chart';
    case 'combo': return 'bar-chart';
    case 'stat': return 'histogram';
    case 'misc': {
      const m = cfg as { variant: string };
      if (m.variant === 'radar') return 'radar-chart';
      if (m.variant === 'treemap') return 'treemap';
      if (m.variant === 'sunburst') return 'pie-chart';
      if (m.variant === 'funnel') return 'bar-chart';
      return 'bar-chart';
    }
    default: return 'bar-chart';
  }
}

/** Generate ChartMeta entries for all prebuilt types */
export const XL_CHART_META: ChartMeta[] = XL_CHART_TYPES.map((type, i) => {
  const labels = LABELS[type];
  const cfg = getConfig(type);
  return {
    id: `xl-${type}`,
    category: toCategory(type),
    comparison: ['item'],
    title: labels.title,
    subtitle: labels.subtitle,
    componentName: type.charAt(0).toUpperCase() + type.slice(1),
    getData: () => getSampleData(cfg.renderer),
    tags: ['prebuilt', 'excel', cfg.renderer],
    order: 200 + i,
    reviewed: true,
  };
});
