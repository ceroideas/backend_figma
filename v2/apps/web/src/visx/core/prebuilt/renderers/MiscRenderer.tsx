/**
 * MiscRenderer — handles 5 misc chart types: radar, treemap, sunburst, waterfall, funnel.
 */
import React, { useMemo, useRef } from 'react';
import { scaleBand, scaleLinear, scaleOrdinal } from '@visx/scale';
import { Group } from '@visx/group';
import { Pie } from '@visx/shape';
import { hierarchy, treemap as d3treemap, treemapSquarify } from 'd3-hierarchy';
import type { RendererProps, MiscConfig } from '../types';
import { mapToCartesian, mapToPie } from '../data/mapData';
import { useChartSetup } from '../../hooks/useChartSetup';
import { useChartTooltip } from '../../hooks/useChartTooltip';
import { CartesianFrame } from '../../components/frames/CartesianFrame';
import { AnimatedElement } from '../../motion/AnimatedElement';
import { ChartTooltip } from '../../components/overlays/ChartTooltip';
import { InteractiveLegend } from '../../components/legend/InteractiveLegend';
import { DataLabel } from '../../components/overlays/DataLabel';
import { SeriesLine } from '../../components/overlays/SeriesLine';
import { ChartTitle } from '../../components/overlays/ChartTitle';
import { useChartLegend } from '../../hooks/useChartLegend';
import type { ThemeTokens, ChartThemeConfig } from '../../theme/themeTypes';
import { withAlpha } from '../../theme/tokens';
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
  positive: tokens.colors.positive,
  negative: tokens.colors.negative,
  textFill: tokens.colors.textSecondary,
  fontFamily: tokens.fonts.ui,
});

export default function MiscRenderer(props: RendererProps) {
  const cfg = props.config as MiscConfig;
  const {
    data, width, height, animate, margin, showLegend, legendPosition,
    showDataLabels, palette, columnMapping, valueFormat, onReady, title, subtitle,
  } = props;

  const svgRef = useRef<SVGSVGElement>(null);
  const { mergedStyles, tooltipStyle } = useChartSetup({ createStyles, styleOverrides: props.styleOverrides });
  const { handleMouseMove, handleMouseLeave, tooltipProps } = useChartTooltip<{ label: string; value: string }>();

  const layout = useChartLegend({ width, height, position: legendPosition, overlay: !showLegend });
  const chartW = showLegend ? layout.chartWidth : width;
  const chartH = showLegend ? layout.chartHeight : height;

  React.useEffect(() => {
    if (onReady) onReady({ svgRef, getData: () => data });
  }, [onReady, data]);

  const formatVal = valueFormat === 'compact' ? (v: number) => formatCompact(v) : (v: number) => v.toLocaleString();

  /* ── Radar ───────────────────────────────────────────────── */
  if (cfg.variant === 'radar') {
    const cartesian = useMemo(() => mapToCartesian(data, columnMapping), [data, columnMapping]);
    const numAxes = cartesian.categories.length;
    const radius = Math.min(chartW, chartH) / 2 - 40;
    const cx = chartW / 2;
    const cy = chartH / 2;
    const angleStep = (2 * Math.PI) / numAxes;

    const maxVal = useMemo(() => {
      let max = 0;
      for (const s of cartesian.series) {
        for (const v of s.values) { if (v != null && v > max) max = v; }
      }
      return max || 1;
    }, [cartesian]);

    const legendItems = cartesian.series.map((s, i) => ({ key: s.key, label: s.label, color: palette[i % palette.length] }));

    return (
      <div style={{ display: 'flex', flexDirection: layout.flexDirection, width, height, position: 'relative' }}>
        {showLegend && layout.legendFirst && <InteractiveLegend items={legendItems} isVisible={() => true} onToggle={() => {}} position={legendPosition} />}
        <div style={{ position: 'relative', flex: 1 }}>
          <svg ref={svgRef} width={chartW} height={chartH}>
            <ChartTitle title={title ?? ''} subtitle={subtitle} x={margin.left} y={14} show={!!title} />
            <Group top={cy} left={cx}>
              {/* Grid rings */}
              {[0.25, 0.5, 0.75, 1].map((pct) => {
                const r = radius * pct;
                const points = Array.from({ length: numAxes }, (_, i) => {
                  const a = i * angleStep - Math.PI / 2;
                  return `${r * Math.cos(a)},${r * Math.sin(a)}`;
                }).join(' ');
                return <polygon key={pct} points={points} fill="none" stroke={mergedStyles.axis.stroke} strokeOpacity={0.3} />;
              })}
              {/* Axis lines + labels */}
              {cartesian.categories.map((cat, i) => {
                const a = i * angleStep - Math.PI / 2;
                const lx = (radius + 14) * Math.cos(a);
                const ly = (radius + 14) * Math.sin(a);
                return (
                  <g key={cat}>
                    <line x1={0} y1={0} x2={radius * Math.cos(a)} y2={radius * Math.sin(a)} stroke={mergedStyles.axis.stroke} strokeOpacity={0.3} />
                    <text x={lx} y={ly} textAnchor="middle" dy="0.35em" fontSize={10} fill={mergedStyles.textFill} fontFamily={mergedStyles.fontFamily}>{cat}</text>
                  </g>
                );
              })}
              {/* Series polygons */}
              {cartesian.series.map((s, si) => {
                const color = palette[si % palette.length];
                const points = s.values.map((v, i) => {
                  const r = ((v ?? 0) / maxVal) * radius;
                  const a = i * angleStep - Math.PI / 2;
                  return `${r * Math.cos(a)},${r * Math.sin(a)}`;
                }).join(' ');
                return (
                  <AnimatedElement key={s.key} animate={animate} element="polygon" points={points} fill={withAlpha(color, 0.2)} stroke={color} strokeWidth={2} />
                );
              })}
            </Group>
          </svg>
        </div>
        {showLegend && !layout.legendFirst && <InteractiveLegend items={legendItems} isVisible={() => true} onToggle={() => {}} position={legendPosition} />}
      </div>
    );
  }

  /* ── Treemap ─────────────────────────────────────────────── */
  if (cfg.variant === 'treemap') {
    const slices = useMemo(() => mapToPie(data, columnMapping), [data, columnMapping]);
    const root = useMemo(() => {
      const h = hierarchy({ children: slices.map(s => ({ name: s.label, value: s.value })) })
        .sum(d => (d as any).value || 0);
      d3treemap<any>().size([chartW - margin.left - margin.right, chartH - margin.top - margin.bottom]).padding(2).tile(treemapSquarify)(h);
      return h;
    }, [slices, chartW, chartH, margin]);

    const colorScale = useMemo(() => scaleOrdinal({ domain: slices.map(s => s.label), range: palette }), [slices, palette]);

    const cellVariants = animate
      ? { hidden: { opacity: 0, scale: 0.9 }, visible: (i: number) => ({ opacity: 1, scale: 1, transition: { delay: i * 0.03, duration: 0.3 } }) }
      : undefined;

    return (
      <div style={{ position: 'relative' }}>
        <svg ref={svgRef} width={chartW} height={chartH}>
          <ChartTitle title={title ?? ''} subtitle={subtitle} x={margin.left} y={14} show={!!title} />
          <Group left={margin.left} top={margin.top}>
            {root.leaves().map((leaf: any, i: number) => {
              const w = leaf.x1 - leaf.x0;
              const h = leaf.y1 - leaf.y0;
              const name = leaf.data.name;
              return (
                <g key={name} onMouseMove={(e) => handleMouseMove(e, i as any, { label: name, value: formatVal(leaf.data.value) })} onMouseLeave={handleMouseLeave}>
                  <AnimatedElement animate={animate} element="rect" variants={cellVariants} custom={i} x={leaf.x0} y={leaf.y0} width={w} height={h} fill={colorScale(name)} rx={2} />
                  {w > 30 && h > 14 && (
                    <DataLabel x={leaf.x0 + w / 2} y={leaf.y0 + h / 2} value={name} anchor="middle" direction="down" offset={0} fontSize={Math.min(11, w / 6)} fill="#fff" fontWeight={600} />
                  )}
                </g>
              );
            })}
          </Group>
        </svg>
        <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
          {(d) => (<div><strong>{d.label}</strong><div>{d.value}</div></div>)}
        </ChartTooltip>
      </div>
    );
  }

  /* ── Sunburst ────────────────────────────────────────────── */
  if (cfg.variant === 'sunburst') {
    const slices = useMemo(() => mapToPie(data, columnMapping), [data, columnMapping]);
    const radius = Math.min(chartW, chartH) / 2 - 20;
    const colorScale = useMemo(() => scaleOrdinal({ domain: slices.map(s => s.label), range: palette }), [slices, palette]);

    return (
      <div style={{ position: 'relative' }}>
        <svg ref={svgRef} width={chartW} height={chartH}>
          <ChartTitle title={title ?? ''} subtitle={subtitle} x={margin.left} y={14} show={!!title} />
          <Group top={chartH / 2} left={chartW / 2}>
            <Pie data={slices} pieValue={d => d.value} outerRadius={radius} innerRadius={radius * 0.35} padAngle={0.02}>
              {(pie) => pie.arcs.map((arc, i) => (
                <AnimatedElement
                  key={arc.data.label}
                  animate={animate}
                  element="path"
                  d={pie.path(arc) || ''}
                  fill={colorScale(arc.data.label)}
                  stroke="#fff"
                  strokeWidth={1}
                  onMouseMove={(e: React.MouseEvent) => handleMouseMove(e, i as any, { label: arc.data.label, value: formatVal(arc.data.value) })}
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
              ))}
            </Pie>
          </Group>
        </svg>
        <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
          {(d) => (<div><strong>{d.label}</strong><div>{d.value}</div></div>)}
        </ChartTooltip>
      </div>
    );
  }

  /* ── Waterfall ───────────────────────────────────────────── */
  if (cfg.variant === 'waterfall') {
    const cartesian = useMemo(() => mapToCartesian(data, columnMapping), [data, columnMapping]);
    const values = cartesian.series[0]?.values ?? [];
    const innerWidth = chartW - margin.left - margin.right;
    const innerHeight = chartH - margin.top - margin.bottom;

    // Build cumulative waterfall
    const waterfallBars = useMemo(() => {
      let running = 0;
      return cartesian.categories.map((cat, i) => {
        const val = values[i] ?? 0;
        const start = running;
        running += val;
        return { label: cat, value: val, start, end: running };
      });
    }, [cartesian, values]);

    const yMin = useMemo(() => Math.min(0, ...waterfallBars.map(b => Math.min(b.start, b.end))), [waterfallBars]);
    const yMax = useMemo(() => Math.max(0, ...waterfallBars.map(b => Math.max(b.start, b.end))), [waterfallBars]);

    const xScale = useMemo(() => scaleBand({ domain: waterfallBars.map(b => b.label), range: [0, innerWidth], padding: 0.3 }), [waterfallBars, innerWidth]);
    const yScale = useMemo(() => scaleLinear({ domain: [yMin - (yMax - yMin) * 0.05, yMax * 1.05 || 1], range: [innerHeight, 0], nice: true }), [yMin, yMax, innerHeight]);

    return (
      <div style={{ position: 'relative' }}>
        <CartesianFrame width={chartW} height={chartH} margin={margin} xScale={xScale as any} yScale={yScale as any} axis={mergedStyles.axis} grid={mergedStyles.grid} useSmartAxis svgRef={svgRef} tickFormatY={(v) => formatVal(Number(v))}>
          <ChartTitle title={title ?? ''} subtitle={subtitle} x={0} y={-margin.top + 14} show={!!title} />
          {waterfallBars.map((bar, i) => {
            const x = xScale(bar.label) ?? 0;
            const isPositive = bar.value >= 0;
            const top = yScale(Math.max(bar.start, bar.end)) as number;
            const bottom = yScale(Math.min(bar.start, bar.end)) as number;
            return (
              <g key={bar.label}>
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={x}
                  y={top}
                  width={xScale.bandwidth()}
                  height={Math.max(0, bottom - top)}
                  fill={isPositive ? mergedStyles.positive : mergedStyles.negative}
                  rx={1}
                  onMouseMove={(e: React.MouseEvent) => handleMouseMove(e, i as any, { label: bar.label, value: `${isPositive ? '+' : ''}${formatVal(bar.value)}` })}
                  onMouseLeave={handleMouseLeave}
                />
                {/* Connector line */}
                {i < waterfallBars.length - 1 && (
                  <SeriesLine
                    points={[
                      { x: x + xScale.bandwidth(), y: yScale(bar.end) as number },
                      { x: xScale(waterfallBars[i + 1].label) ?? 0, y: yScale(bar.end) as number },
                    ]}
                    strokeDasharray="2 2"
                  />
                )}
                {showDataLabels && (
                  <DataLabel x={x + xScale.bandwidth() / 2} y={top} value={formatVal(bar.value)} direction="up" offset={4} />
                )}
              </g>
            );
          })}
        </CartesianFrame>
        <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
          {(d) => (<div><strong>{d.label}</strong><div>{d.value}</div></div>)}
        </ChartTooltip>
      </div>
    );
  }

  /* ── Funnel ──────────────────────────────────────────────── */
  // Funnel: horizontal centered bars decreasing in width
  const slices = useMemo(() => mapToPie(data, columnMapping), [data, columnMapping]);
  const maxVal = useMemo(() => Math.max(...slices.map(s => s.value), 1), [slices]);
  const stepH = (chartH - margin.top - margin.bottom) / Math.max(slices.length, 1);
  const maxBarW = chartW - margin.left - margin.right;

  const funnelVariants = animate
    ? { hidden: { scaleX: 0, opacity: 0 }, visible: (i: number) => ({ scaleX: 1, opacity: 1, transition: { delay: i * 0.06, duration: 0.4 } }) }
    : undefined;

  return (
    <div style={{ position: 'relative' }}>
      <svg ref={svgRef} width={chartW} height={chartH}>
        <ChartTitle title={title ?? ''} subtitle={subtitle} x={margin.left} y={14} show={!!title} />
        <Group left={chartW / 2} top={margin.top}>
          {slices.map((s, i) => {
            const barW = (s.value / maxVal) * maxBarW;
            const y = i * stepH;
            return (
              <g key={s.label} onMouseMove={(e) => handleMouseMove(e, i as any, { label: s.label, value: formatVal(s.value) })} onMouseLeave={handleMouseLeave}>
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  variants={funnelVariants}
                  custom={i}
                  x={-barW / 2}
                  y={y + 2}
                  width={barW}
                  height={stepH - 4}
                  fill={palette[i % palette.length]}
                  rx={3}
                  style={{ transformOrigin: `0px ${y + stepH / 2}px` }}
                />
                <DataLabel x={0} y={y + stepH / 2} value={s.label} anchor="middle" direction="down" offset={0} fill="#fff" fontWeight={600} fontSize={11} />
              </g>
            );
          })}
        </Group>
      </svg>
      <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
        {(d) => (<div><strong>{d.label}</strong><div>{d.value}</div></div>)}
      </ChartTooltip>
    </div>
  );
}
