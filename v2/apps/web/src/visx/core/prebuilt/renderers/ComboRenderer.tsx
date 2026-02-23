/**
 * ComboRenderer — handles 4 combo chart types.
 * Column + Line, dual-axis, area + column combinations.
 */
import React, { useMemo, useRef } from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { LinePath } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import type { RendererProps, ComboConfig, ChartMargin } from '../types';

import { mapToCartesian } from '../data/mapData';
import { useChartSetup } from '../../hooks/useChartSetup';
import { useChartTooltip } from '../../hooks/useChartTooltip';
import { useSeriesToggle } from '../../hooks/useSeriesToggle';
import { useChartLegend } from '../../hooks/useChartLegend';
import { CartesianFrame } from '../../components/frames/CartesianFrame';
import { AnimatedElement } from '../../motion/AnimatedElement';
import { ChartTooltip } from '../../components/overlays/ChartTooltip';
import { InteractiveLegend } from '../../components/legend/InteractiveLegend';
import { ChartTitle } from '../../components/overlays/ChartTitle';
import type { ThemeTokens, ChartThemeConfig } from '../../theme/themeTypes';
import { formatCompact } from '../../utils/formatters';

const createStyles = (tokens: ThemeTokens, _ct: ChartThemeConfig) => ({
  axis: {
    stroke: tokens.colors.border,
    tickStroke: 'transparent',
    tickLength: 0,
    tickLabelColor: tokens.colors.textSecondary,
    tickLabelFontSize: 11,
    tickLabelFontFamily: tokens.fonts.ui,
    baselineStroke: tokens.colors.border,
    baselineWidth: 1,
  },
  grid: {
    stroke: tokens.colors.border,
    strokeOpacity: 0.5,
    strokeDasharray: '2 3',
  },
});

export default function ComboRenderer(props: RendererProps) {
  const cfg = props.config as ComboConfig;
  const {
    data, width, height, animate, margin: baseMar, showLegend, legendPosition,
    showDataLabels, palette, columnMapping, valueFormat, onReady,
    xAxisTitle, yAxisTitle, title, subtitle,
  } = props;

  const svgRef = useRef<SVGSVGElement>(null);
  const { mergedStyles, tooltipStyle } = useChartSetup({ createStyles, styleOverrides: props.styleOverrides });

  const cartesian = useMemo(() => mapToCartesian(data, columnMapping), [data, columnMapping]);
  const seriesKeys = useMemo(() => cartesian.series.map(s => s.key), [cartesian]);
  const { isVisible, toggleSeries, visibleKeys } = useSeriesToggle(seriesKeys);

  // Split series: first half as bars, rest as lines
  const splitIdx = Math.max(1, Math.ceil(visibleKeys.length / 2));
  const barKeys = visibleKeys.slice(0, splitIdx);
  const lineKeys = visibleKeys.slice(splitIdx);

  const layout = useChartLegend({ width, height, position: legendPosition, overlay: !showLegend });
  const chartW = showLegend ? layout.chartWidth : width;
  const chartH = showLegend ? layout.chartHeight : height;

  const margin: ChartMargin = useMemo(() => {
    let m = baseMar;
    if (cfg.dualAxis) m = { ...m, right: Math.max(m.right, 50) };
    if (xAxisTitle) m = { ...m, bottom: m.bottom + 20 };
    return m;
  }, [baseMar, cfg.dualAxis, xAxisTitle]);

  const innerWidth = chartW - margin.left - margin.right;
  const innerHeight = chartH - margin.top - margin.bottom;

  const categoryScale = useMemo(
    () => scaleBand({ domain: cartesian.categories, range: [0, innerWidth], padding: 0.2 }),
    [cartesian.categories, innerWidth],
  );

  const barMax = useMemo(() => {
    let max = 0;
    for (const s of cartesian.series) {
      if (!barKeys.includes(s.key)) continue;
      for (const v of s.values) { if (v != null && Math.abs(v) > max) max = Math.abs(v); }
    }
    return max;
  }, [cartesian, barKeys]);

  const lineMax = useMemo(() => {
    let max = 0;
    for (const s of cartesian.series) {
      if (!lineKeys.includes(s.key)) continue;
      for (const v of s.values) { if (v != null && Math.abs(v) > max) max = Math.abs(v); }
    }
    return max;
  }, [cartesian, lineKeys]);

  const yScaleLeft = useMemo(
    () => scaleLinear({ domain: [0, (barMax || lineMax) * 1.05 || 1], range: [innerHeight, 0], nice: true }),
    [barMax, lineMax, innerHeight],
  );

  const yScaleRight = useMemo(
    () => cfg.dualAxis
      ? scaleLinear({ domain: [0, (lineMax || barMax) * 1.05 || 1], range: [innerHeight, 0], nice: true })
      : yScaleLeft,
    [cfg.dualAxis, lineMax, barMax, innerHeight, yScaleLeft],
  );

  const { handleMouseMove, handleMouseLeave, tooltipProps } = useChartTooltip<{
    category: string; series: string; value: number;
  }>();

  React.useEffect(() => {
    if (onReady) onReady({ svgRef, getData: () => data });
  }, [onReady, data]);

  const formatVal = valueFormat === 'compact' ? (v: number) => formatCompact(v) : (v: number) => v.toLocaleString();

  const barGroupScale = useMemo(
    () => scaleBand({ domain: barKeys, range: [0, categoryScale.bandwidth()], padding: 0.1 }),
    [barKeys, categoryScale],
  );

  const barVariants = animate
    ? { hidden: { scaleY: 0, opacity: 0 }, visible: (i: number) => ({ scaleY: 1, opacity: 1, transition: { delay: i * 0.02, duration: 0.4 } }) }
    : undefined;

  const legendItems = seriesKeys.map((key, i) => ({
    key,
    label: key,
    color: palette[i % palette.length],
    shape: lineKeys.includes(key) ? 'line' as const : 'square' as const,
  }));

  return (
    <div style={{ display: 'flex', flexDirection: layout.flexDirection, width, height, position: 'relative' }}>
      {showLegend && layout.legendFirst && (
        <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} position={legendPosition} />
      )}
      <div style={{ position: 'relative', flex: 1 }}>
        <CartesianFrame
          width={chartW}
          height={chartH}
          margin={margin}
          xScale={categoryScale as any}
          yScale={yScaleLeft as any}
          axis={mergedStyles.axis}
          grid={mergedStyles.grid}
          useSmartAxis
          svgRef={svgRef}
          tickFormatY={(v) => formatVal(Number(v))}
          xAxisTitle={xAxisTitle}
          yAxisTitle={yAxisTitle}
          showRightAxis={cfg.dualAxis}          yScaleRight={cfg.dualAxis ? yScaleRight as any : undefined}
          marginRight={margin.right}
          tickFormatYRight={cfg.dualAxis ? (v) => formatVal(Number(v)) : undefined}
        >
          <ChartTitle title={title ?? ''} subtitle={subtitle} x={0} y={-margin.top + 14} show={!!title} />
          {/* Bar series */}
          {barKeys.map((key, si) => {
            const series = cartesian.series.find(s => s.key === key);
            if (!series) return null;
            const globalIdx = seriesKeys.indexOf(key);
            return series.values.map((val, ci) => {
              if (val == null) return null;
              const cat = cartesian.categories[ci];
              const x = (categoryScale(cat) ?? 0) + (barGroupScale(key) ?? 0);
              const y = yScaleLeft(Math.abs(val)) as number;
              const h = innerHeight - y;
              return (
                <AnimatedElement
                  key={`bar-${key}-${ci}`}
                  animate={animate}
                  element="rect"
                  variants={barVariants}
                  custom={si * cartesian.categories.length + ci}
                  x={x}
                  y={y}
                  width={barGroupScale.bandwidth()}
                  height={Math.max(0, h)}
                  fill={palette[globalIdx % palette.length]}
                  rx={1}
                  style={{ transformOrigin: `${x + barGroupScale.bandwidth() / 2}px ${innerHeight}px` }}
                  onMouseMove={(e: React.MouseEvent) => handleMouseMove(e, `${key}-${ci}` as any, { category: cat, series: series.label, value: val })}
                  onMouseLeave={handleMouseLeave}
                />
              );
            });
          })}

          {/* Line series */}
          {lineKeys.map((key) => {
            const series = cartesian.series.find(s => s.key === key);
            if (!series) return null;
            const yS = cfg.dualAxis ? yScaleRight : yScaleLeft;
            const globalIdx = seriesKeys.indexOf(key);
            const color = palette[globalIdx % palette.length];

            const lineData = series.values.map((v, ci) => ({
              x: (categoryScale(cartesian.categories[ci]) ?? 0) + categoryScale.bandwidth() / 2,
              y: v != null ? (yS(v) as number) : null,
              value: v,
              category: cartesian.categories[ci],
            })).filter(d => d.y != null) as Array<{ x: number; y: number; value: number; category: string }>;

            return (
              <g key={`line-${key}`}>
                <LinePath
                  data={lineData}
                  x={d => d.x}
                  y={d => d.y}
                  stroke={color}
                  strokeWidth={2.5}
                  curve={curveMonotoneX}
                />
                {lineData.map((d, ci) => (
                  <AnimatedElement
                    key={ci}
                    animate={animate}
                    element="circle"
                    cx={d.x}
                    cy={d.y}
                    r={4}
                    fill={color}
                    stroke="#fff"
                    strokeWidth={1.5}
                    onMouseMove={(e: React.MouseEvent) => handleMouseMove(e, `${key}-${ci}` as any, { category: d.category, series: series.label, value: d.value })}
                    onMouseLeave={handleMouseLeave}
                  />
                ))}
              </g>
            );
          })}
        </CartesianFrame>
        <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
          {(d) => (
            <div>
              <strong>{d.category}</strong>
              <div>{d.series}: {formatVal(d.value)}</div>
            </div>
          )}
        </ChartTooltip>
      </div>
      {showLegend && !layout.legendFirst && (
        <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} position={legendPosition} />
      )}
    </div>
  );
}
