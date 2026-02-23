/**
 * Registry — maps each XlChartType to its RendererConfig.
 */
import type {
  XlChartType, RendererConfig,
  BarConfig, LineConfig, AreaConfig, PieConfig, ScatterConfig,
  StockConfig, ComboConfig, StatConfig, MiscConfig,
} from './types';

/* ── Helpers ───────────────────────────────────────────────── */

const bar = (orientation: BarConfig['orientation'], stackMode: BarConfig['stackMode'], zoomable = false): BarConfig =>
  ({ renderer: 'bar', orientation, stackMode, zoomable });

const line = (stackMode: LineConfig['stackMode'], showMarkers: boolean, curve: LineConfig['curve'] = 'monotoneX', zoomable = false): LineConfig =>
  ({ renderer: 'line', stackMode, showMarkers, curve, zoomable });

const area = (stackMode: AreaConfig['stackMode'], curve: AreaConfig['curve'] = 'monotoneX', zoomable = false): AreaConfig =>
  ({ renderer: 'area', stackMode, curve, zoomable });

const pie = (variant: PieConfig['variant'], exploded: boolean, innerRadiusRatio: number, zoomable = false): PieConfig =>
  ({ renderer: 'pie', variant, exploded, innerRadiusRatio, zoomable });

const scatter = (join: ScatterConfig['join'], showMarkers: boolean, sizeColumn: boolean, zoomable = false): ScatterConfig =>
  ({ renderer: 'scatter', join, showMarkers, sizeColumn, zoomable });

const stock = (variant: StockConfig['variant']): StockConfig =>
  ({ renderer: 'stock', variant });

const combo = (dualAxis: boolean, defaultSplit: ComboConfig['defaultSplit']): ComboConfig =>
  ({ renderer: 'combo', dualAxis, defaultSplit });

const stat = (variant: StatConfig['variant']): StatConfig =>
  ({ renderer: 'stat', variant });

const misc = (variant: MiscConfig['variant']): MiscConfig =>
  ({ renderer: 'misc', variant });

/* ── Registry ──────────────────────────────────────────────── */

export const REGISTRY: Record<XlChartType, RendererConfig> = {
  // Bar/Column (12)
  xlColumnClustered:      bar('vertical', 'clustered'),
  xlColumnStacked:        bar('vertical', 'stacked'),
  xlColumnStacked100:     bar('vertical', 'stacked100'),
  xlColumnClusteredEx:    bar('vertical', 'clustered', true),
  xlColumnStackedEx:      bar('vertical', 'stacked', true),
  xlColumnStacked100Ex:   bar('vertical', 'stacked100', true),
  xlBarClustered:         bar('horizontal', 'clustered'),
  xlBarStacked:           bar('horizontal', 'stacked'),
  xlBarStacked100:        bar('horizontal', 'stacked100'),
  xlBarClusteredEx:       bar('horizontal', 'clustered', true),
  xlBarStackedEx:         bar('horizontal', 'stacked', true),
  xlBarStacked100Ex:      bar('horizontal', 'stacked100', true),

  // Line (10)
  xlLine:                     line('none', false),
  xlLineMarkers:              line('none', true),
  xlLineStacked:              line('stacked', false),
  xlLineMarkersStacked:       line('stacked', true),
  xlLineStacked100:           line('stacked100', false),
  xlLineMarkersStacked100:    line('stacked100', true),
  xlLineEx:                   line('none', false, 'natural', true),
  xlLineStackedEx:            line('stacked', false, 'monotoneX', true),
  xlLineStacked100Ex:         line('stacked100', false, 'monotoneX', true),
  xlLineMarkersStackedEx:     line('stacked', true, 'monotoneX', true),

  // Area (6)
  xlArea:             area('none'),
  xlAreaStacked:      area('stacked'),
  xlAreaStacked100:   area('stacked100'),
  xlAreaEx:           area('none', 'natural', true),
  xlAreaStackedEx:    area('stacked', 'monotoneX', true),
  xlAreaStacked100Ex: area('stacked100', 'monotoneX', true),

  // Pie/Doughnut (8)
  xlPie:               pie('pie', false, 0),
  xlPieExploded:       pie('pie', true, 0),
  xlPieEx:             pie('pie', false, 0, true),
  xlPieOfPie:          pie('pieOfPie', false, 0),
  xlBarOfPie:          pie('barOfPie', false, 0),
  xlDoughnut:          pie('doughnut', false, 0.5),
  xlDoughnutExploded:  pie('doughnut', true, 0.5),
  xlDoughnutEx:        pie('doughnut', false, 0.5, true),

  // Scatter/Bubble (8)
  xlXYScatter:                scatter('none', true, false),
  xlXYScatterLines:           scatter('straight', true, false),
  xlXYScatterLinesNoMarkers:  scatter('straight', false, false),
  xlXYScatterSmooth:          scatter('smooth', true, false),
  xlXYScatterSmoothNoMarkers: scatter('smooth', false, false),
  xlXYScatterEx:              scatter('none', true, false, true),
  xlBubble:                   scatter('none', true, true),
  xlBubbleEx:                 scatter('none', true, true, true),

  // Stock (4)
  xlStockHLC:   stock('hlc'),
  xlStockOHLC:  stock('ohlc'),
  xlStockVHLC:  stock('vhlc'),
  xlStockVOHLC: stock('vohlc'),

  // Combo (4)
  xlCombo:                                    combo(false, 'column-line'),
  xlComboColumnClusteredLine:                 combo(false, 'column-line'),
  xlComboColumnClusteredLineSecondaryAxis:    combo(true, 'column-line'),
  xlComboAreaStackedColumnClustered:          combo(false, 'area-column'),

  // Statistical (3)
  xlBoxwhisker: stat('boxwhisker'),
  xlHistogram:  stat('histogram'),
  xlPareto:     stat('pareto'),

  // Misc (5)
  xlRadar:     misc('radar'),
  xlTreemap:   misc('treemap'),
  xlSunburst:  misc('sunburst'),
  xlWaterfall: misc('waterfall'),
  xlFunnel:    misc('funnel'),
};

/** All registered chart type strings */
export const XL_CHART_TYPES = Object.keys(REGISTRY) as XlChartType[];

/** Get config for a chart type */
export function getConfig(type: XlChartType): RendererConfig {
  return REGISTRY[type];
}

/** Get the renderer name for a chart type */
export function getRendererName(type: XlChartType): RendererConfig['renderer'] {
  return REGISTRY[type].renderer;
}
