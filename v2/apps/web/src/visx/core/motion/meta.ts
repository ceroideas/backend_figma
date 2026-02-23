/**
 * Motion Factory Metadata — human-written descriptions, param tables,
 * and "used by" lists that sit alongside the functions in motionFactories.ts.
 */

export interface MotionFactoryParam {
  name: string;
  type: string;
  default: string;
}

export interface MotionFactoryMeta {
  id: string;
  name: string;
  color: string;
  animationType: string;
  chartCount: string;
  desc: string;
  usedBy: string;
  params: MotionFactoryParam[];
  example: string;
}

export const MOTION_FACTORY_META: MotionFactoryMeta[] = [
  {
    id: 'stagger-scale',
    name: 'createStaggerScale',
    color: '#4a93b6',
    animationType: 'scale',
    chartCount: '65+',
    desc: 'Scales elements from 0\u21921 with per-item stagger delay. The workhorse animation for bar-type charts.',
    usedBy: 'BarChart, StackedBarChart, GroupedBarChart, HorizontalBarChart, WaterfallChart, Histogram, Treemap, BoxPlot, Bullet, Funnel, Pyramid, Gantt, Marimekko',
    params: [
      { name: 'prop', type: '"scaleY" | "scaleX" | "scale"', default: '"scaleY"' },
      { name: 'origin', type: 'string', default: '"bottom"' },
      { name: 'fromValue', type: 'number', default: '0' },
      { name: 'duration', type: 'number', default: '0.5' },
      { name: 'stagger', type: 'number', default: '0.06' },
      { name: 'ease', type: 'number[] | string', default: '[0.25, 0.1, 0.25, 1]' },
      { name: 'delay', type: 'number', default: '0' },
    ],
    example: `createStaggerScale({
  prop: 'scaleY',
  origin: 'bottom',
  duration: 0.5,
  stagger: 0.06,
})
// \u2192 hidden: { scaleY: 0 } \u2192 visible(i): { scaleY: 1 }`,
  },
  {
    id: 'clip-reveal',
    name: 'createClipReveal',
    color: '#76c0c1',
    animationType: 'clip',
    chartCount: '12+',
    desc: 'Reveals content by expanding a clip-rect from 0 to 100%. Used for area and stream charts.',
    usedBy: 'AreaChart, StackedAreaChart, StreamGraph, BrushChart, FanChart',
    params: [
      { name: 'direction', type: '"horizontal" | "vertical"', default: '"horizontal"' },
      { name: 'duration', type: 'number', default: '1.8' },
      { name: 'ease', type: 'number[] | string', default: '[0.25, 0.1, 0.25, 1]' },
      { name: 'delay', type: 'number', default: '0' },
    ],
    example: `createClipReveal({ direction: 'horizontal', duration: 1.8 })
// \u2192 { clipVariants, clipTransition }
// hidden: { width: 0 } \u2192 visible: { width: '100%' }`,
  },
  {
    id: 'path-draw',
    name: 'createPathDraw',
    color: '#3a9a6e',
    animationType: 'path-draw',
    chartCount: '15+',
    desc: 'Draws SVG paths by animating pathLength 0\u21921 with per-series stagger. The line chart signature.',
    usedBy: 'LineChart, SlopeChart, BumpChart, RadarChart, ConnectedScatterPlot, RadialLineChart, StepLineChart, ParallelCoordinates',
    params: [
      { name: 'seriesStagger', type: 'number', default: '0.15' },
      { name: 'duration', type: 'number', default: '2' },
      { name: 'ease', type: 'number[] | string', default: '[0.25, 0.1, 0.25, 1]' },
      { name: 'delay', type: 'number', default: '0' },
    ],
    example: `createPathDraw({ duration: 2, seriesStagger: 0.15 })
// \u2192 { pathVariants, pathTransition(seriesIndex) }
// hidden: { pathLength: 0 } \u2192 visible: { pathLength: 1 }`,
  },
  {
    id: 'dot-scatter',
    name: 'createDotScatter',
    color: '#d4a340',
    animationType: 'scale',
    chartCount: '10+',
    desc: 'Pops dots in with overshoot easing and optional jitter for scatter-type charts.',
    usedBy: 'ScatterPlot, BubbleChart, BeeswarmPlot, DotPlot, StripPlot, ConnectedScatterPlot dots',
    params: [
      { name: 'jitter', type: 'boolean', default: 'false' },
      { name: 'jitterFrequency', type: 'number', default: '1.7' },
      { name: 'jitterAmplitude', type: 'number', default: '0.03' },
      { name: 'duration', type: 'number', default: '0.45' },
      { name: 'stagger', type: 'number', default: '0.04' },
      { name: 'ease', type: 'number[] | string', default: '[0.34, 1.56, 0.64, 1]' },
      { name: 'delay', type: 'number', default: '0' },
    ],
    example: `createDotScatter({
  duration: 0.45,
  stagger: 0.04,
  jitter: true,
})
// \u2192 hidden: { scale: 0 } \u2192 visible(i): { scale: 1 }`,
  },
  {
    id: 'cell-fade',
    name: 'createCellFade',
    color: '#b85e80',
    animationType: 'opacity',
    chartCount: '8+',
    desc: 'Fades grid cells in with ultra-fast stagger for dense matrix visualizations.',
    usedBy: 'Heatmap, CalendarHeatmap, CorrelationMatrix, ConfusionMatrix, WaffleChart, DotMatrixChart',
    params: [
      { name: 'duration', type: 'number', default: '0.4' },
      { name: 'stagger', type: 'number', default: '0.02' },
      { name: 'ease', type: 'number[] | string', default: '[0.25, 0.1, 0.25, 1]' },
      { name: 'delay', type: 'number', default: '0' },
    ],
    example: `createCellFade({ stagger: 0.02, duration: 0.4 })
// \u2192 hidden: { opacity: 0 } \u2192 visible(i): { opacity: 1 }`,
  },
  {
    id: 'compound-scale',
    name: 'createCompoundScale',
    color: '#7e6bae',
    animationType: 'compound',
    chartCount: '12+',
    desc: 'Combines opacity + scale for radial/circular chart segments. Entrance with zoom-in.',
    usedBy: 'DonutChart, PieChart, SunburstChart, PackChart, SemiCircleChart, PolarAreaChart, GaugeChart, NestedDonutChart',
    params: [
      { name: 'fromScale', type: 'number', default: '0.8' },
      { name: 'duration', type: 'number', default: '0.5' },
      { name: 'stagger', type: 'number', default: '0.08' },
      { name: 'ease', type: 'number[] | string', default: '[0.25, 0.1, 0.25, 1]' },
      { name: 'delay', type: 'number', default: '0' },
    ],
    example: `createCompoundScale({ fromScale: 0.8, stagger: 0.08 })
// \u2192 hidden: { opacity: 0, scale: 0.8 }
// \u2192 visible(i): { opacity: 1, scale: 1 }`,
  },
  {
    id: 'center-text',
    name: 'createCenterText',
    color: '#cc7a3c',
    animationType: 'compound',
    chartCount: '5+',
    desc: 'Delayed entrance for center labels (donut totals, gauge values). Waits for surrounding animation.',
    usedBy: 'DonutChart center, GaugeChart value, ProgressChart label',
    params: [
      { name: 'fromScale', type: 'number', default: '0.6' },
      { name: 'delay', type: 'number', default: '0.4' },
      { name: 'duration', type: 'number', default: '0.5' },
      { name: 'ease', type: 'number[] | string', default: '"easeOut"' },
    ],
    example: `createCenterText({ delay: 0.4, fromScale: 0.6 })
// \u2192 hidden: { opacity: 0, scale: 0.6 }
// \u2192 visible: { opacity: 1, scale: 1 }
// Note: NOT index-based \u2014 single element animation`,
  },
  {
    id: 'band-fade',
    name: 'createBandFade',
    color: '#c15a50',
    animationType: 'opacity',
    chartCount: '4+',
    desc: 'Staggers opacity for layered confidence/fan bands. Higher delay lets the base chart animate first.',
    usedBy: 'FanChart bands, ErrorBarChart whiskers, BrushChart selection',
    params: [
      { name: 'delay', type: 'number', default: '1.2' },
      { name: 'stagger', type: 'number', default: '0.15' },
      { name: 'duration', type: 'number', default: '0.6' },
      { name: 'ease', type: 'number[] | string', default: '"easeOut"' },
    ],
    example: `createBandFade({ delay: 1.2, stagger: 0.15 })
// \u2192 hidden: { opacity: 0 } \u2192 visible(i): { opacity: 1 }
// High base delay: bands appear after main line draws`,
  },
];
