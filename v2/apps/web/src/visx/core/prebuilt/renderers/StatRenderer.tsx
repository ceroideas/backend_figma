/**
 * StatRenderer — handles 3 statistical chart types: box-whisker, histogram, pareto.
 */
import React, { useMemo, useRef } from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { LinePath } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import type { RendererProps, StatConfig } from '../types';
import { mapToCartesian } from '../data/mapData';
import { useChartSetup } from '../../hooks/useChartSetup';
import { useChartTooltip } from '../../hooks/useChartTooltip';
import { CartesianFrame } from '../../components/frames/CartesianFrame';
import { AnimatedElement } from '../../motion/AnimatedElement';
import { ChartTooltip } from '../../components/overlays/ChartTooltip';
import { DataLabel } from '../../components/overlays/DataLabel';
import { ErrorBar } from '../../components/overlays/ErrorBar';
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
  boxFill: tokens.colors.series.teal,
  whiskerStroke: tokens.colors.textSecondary,
  medianStroke: tokens.colors.textPrimary,
  accent: tokens.colors.accent,
});

interface BoxStats {
  label: string;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
}

function computeBoxStats(values: number[]): Omit<BoxStats, 'label'> {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  if (n === 0) return { min: 0, q1: 0, median: 0, q3: 0, max: 0 };
  const q = (p: number) => {
    const pos = (n - 1) * p;
    const lo = Math.floor(pos);
    const hi = Math.ceil(pos);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
  };
  return { min: sorted[0], q1: q(0.25), median: q(0.5), q3: q(0.75), max: sorted[n - 1] };
}

export default function StatRenderer(props: RendererProps) {
  const cfg = props.config as StatConfig;
  const {
    data, width, height, animate, margin: baseMar, palette, columnMapping,
    showDataLabels, valueFormat, onReady, xAxisTitle, yAxisTitle, title, subtitle,
  } = props;

  const svgRef = useRef<SVGSVGElement>(null);
  const { mergedStyles, tooltipStyle } = useChartSetup({ createStyles, styleOverrides: props.styleOverrides });

  const margin = useMemo(() => xAxisTitle ? { ...baseMar, bottom: baseMar.bottom + 20 } : baseMar, [baseMar, xAxisTitle]);

  const cartesian = useMemo(() => mapToCartesian(data, columnMapping), [data, columnMapping]);
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const { handleMouseMove, handleMouseLeave, tooltipProps } = useChartTooltip<{ label: string; detail: string }>();

  React.useEffect(() => {
    if (onReady) onReady({ svgRef, getData: () => data });
  }, [onReady, data]);

  const formatVal = valueFormat === 'compact' ? (v: number) => formatCompact(v) : (v: number) => v.toLocaleString();

  if (cfg.variant === 'boxwhisker') {
    // Each numeric series becomes a box
    const boxes: BoxStats[] = useMemo(() =>
      cartesian.series.map(s => {
        const vals = s.values.filter((v): v is number => v != null);
        return { label: s.label, ...computeBoxStats(vals) };
      }), [cartesian]);

    const xScale = useMemo(() => scaleBand({ domain: boxes.map(b => b.label), range: [0, innerWidth], padding: 0.3 }), [boxes, innerWidth]);
    const yMax = useMemo(() => Math.max(...boxes.map(b => b.max), 0), [boxes]);
    const yMin = useMemo(() => Math.min(...boxes.map(b => b.min), 0), [boxes]);
    const yScale = useMemo(() => scaleLinear({ domain: [yMin - (yMax - yMin) * 0.05, yMax * 1.05 || 1], range: [innerHeight, 0], nice: true }), [yMin, yMax, innerHeight]);

    return (
      <div style={{ position: 'relative' }}>
        <CartesianFrame width={width} height={height} margin={margin} xScale={xScale as any} yScale={yScale as any} axis={mergedStyles.axis} grid={mergedStyles.grid} useSmartAxis svgRef={svgRef} tickFormatY={(v) => formatVal(Number(v))} xAxisTitle={xAxisTitle} yAxisTitle={yAxisTitle}>
          <ChartTitle title={title ?? ''} subtitle={subtitle} x={0} y={-margin.top + 14} show={!!title} />
          {boxes.map((box, i) => {
            const cx = (xScale(box.label) ?? 0) + xScale.bandwidth() / 2;
            const bw = xScale.bandwidth() * 0.6;
            return (
              <g key={box.label} onMouseMove={(e) => handleMouseMove(e, i as any, { label: box.label, detail: `Q1:${formatVal(box.q1)} Med:${formatVal(box.median)} Q3:${formatVal(box.q3)}` })} onMouseLeave={handleMouseLeave}>
                {/* Whisker error bar (stem + caps) */}
                <ErrorBar x={cx} upper={yScale(box.max) as number} lower={yScale(box.min) as number} capWidth={bw / 2} stroke={mergedStyles.whiskerStroke} animate={animate} animationIndex={i} />
                {/* Box */}
                <AnimatedElement animate={animate} element="rect" x={cx - bw / 2} y={yScale(box.q3) as number} width={bw} height={Math.abs((yScale(box.q1) as number) - (yScale(box.q3) as number))} fill={palette[i % palette.length]} fillOpacity={0.7} stroke={palette[i % palette.length]} strokeWidth={1} rx={2} />
                {/* Median */}
                <AnimatedElement animate={animate} element="line" x1={cx - bw / 2} y1={yScale(box.median) as number} x2={cx + bw / 2} y2={yScale(box.median) as number} stroke={mergedStyles.medianStroke} strokeWidth={2} />
              </g>
            );
          })}
        </CartesianFrame>
        <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
          {(d) => (<div><strong>{d.label}</strong><div>{d.detail}</div></div>)}
        </ChartTooltip>
      </div>
    );
  }

  if (cfg.variant === 'histogram') {
    // Use first numeric column, bin into ~10 bins
    const values = useMemo(() => {
      const numCol = cartesian.series[0];
      return numCol ? numCol.values.filter((v): v is number => v != null) : [];
    }, [cartesian]);

    const bins = useMemo(() => {
      if (!values.length) return [];
      const min = Math.min(...values);
      const max = Math.max(...values);
      const binCount = Math.min(20, Math.max(5, Math.ceil(Math.sqrt(values.length))));
      const step = (max - min) / binCount || 1;
      const b: { x0: number; x1: number; count: number }[] = [];
      for (let i = 0; i < binCount; i++) {
        b.push({ x0: min + i * step, x1: min + (i + 1) * step, count: 0 });
      }
      for (const v of values) {
        const idx = Math.min(Math.floor((v - min) / step), binCount - 1);
        b[idx].count++;
      }
      return b;
    }, [values]);

    const xScale = useMemo(() => scaleLinear({
      domain: bins.length ? [bins[0].x0, bins[bins.length - 1].x1] : [0, 1],
      range: [0, innerWidth],
    }), [bins, innerWidth]);

    const yScale = useMemo(() => scaleLinear({
      domain: [0, Math.max(...bins.map(b => b.count), 1) * 1.1],
      range: [innerHeight, 0],
      nice: true,
    }), [bins, innerHeight]);

    return (
      <div style={{ position: 'relative' }}>
        <CartesianFrame width={width} height={height} margin={margin} xScale={xScale as any} yScale={yScale as any} axis={mergedStyles.axis} grid={mergedStyles.grid} useSmartAxis svgRef={svgRef} tickFormatY={(v) => String(Math.round(Number(v)))} xAxisTitle={xAxisTitle} yAxisTitle={yAxisTitle}>
          <ChartTitle title={title ?? ''} subtitle={subtitle} x={0} y={-margin.top + 14} show={!!title} />
          {bins.map((bin, i) => {
            const x = xScale(bin.x0) as number;
            const w = Math.max(0, (xScale(bin.x1) as number) - x - 1);
            const y = yScale(bin.count) as number;
            const h = innerHeight - y;
            return (
              <AnimatedElement
                key={i}
                animate={animate}
                element="rect"
                x={x}
                y={y}
                width={w}
                height={Math.max(0, h)}
                fill={palette[0]}
                fillOpacity={0.8}
                rx={1}
                onMouseMove={(e: React.MouseEvent) => handleMouseMove(e, i as any, { label: `${formatVal(bin.x0)} – ${formatVal(bin.x1)}`, detail: `Count: ${bin.count}` })}
                onMouseLeave={handleMouseLeave}
              />
            );
          })}
        </CartesianFrame>
        <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
          {(d) => (<div><strong>{d.label}</strong><div>{d.detail}</div></div>)}
        </ChartTooltip>
      </div>
    );
  }

  // Pareto: bars sorted descending + cumulative % line
  const paretoData = useMemo(() => {
    const items = cartesian.categories.map((cat, i) => ({
      label: cat,
      value: cartesian.series[0]?.values[i] ?? 0,
    })).sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

    const total = items.reduce((sum, it) => sum + (it.value ?? 0), 0);
    let cumulative = 0;
    return items.map(it => {
      cumulative += it.value ?? 0;
      return { ...it, cumPct: total > 0 ? (cumulative / total) * 100 : 0 };
    });
  }, [cartesian]);

  const xScale = useMemo(() => scaleBand({ domain: paretoData.map(d => d.label), range: [0, innerWidth], padding: 0.2 }), [paretoData, innerWidth]);
  const yMax = useMemo(() => Math.max(...paretoData.map(d => d.value ?? 0), 0), [paretoData]);
  const yScale = useMemo(() => scaleLinear({ domain: [0, yMax * 1.1 || 1], range: [innerHeight, 0], nice: true }), [yMax, innerHeight]);
  const y2Scale = useMemo(() => scaleLinear({ domain: [0, 100], range: [innerHeight, 0] }), [innerHeight]);

  return (
    <div style={{ position: 'relative' }}>
      <CartesianFrame
        width={width}
        height={height}
        margin={{ ...margin, right: Math.max(margin.right, 50) }}
        xScale={xScale as any}
        yScale={yScale as any}
        axis={mergedStyles.axis}
        grid={mergedStyles.grid}
        useSmartAxis
        svgRef={svgRef}
        tickFormatY={(v) => formatVal(Number(v))}
        showRightAxis
        yScaleRight={y2Scale as any}
        marginRight={Math.max(margin.right, 50)}
        tickFormatYRight={(v) => `${Number(v)}%`}
        xAxisTitle={xAxisTitle}
        yAxisTitle={yAxisTitle}
      >
        <ChartTitle title={title ?? ''} subtitle={subtitle} x={0} y={-margin.top + 14} show={!!title} />
        {paretoData.map((d, i) => {
          const x = xScale(d.label) ?? 0;
          const y = yScale(d.value ?? 0) as number;
          return (
            <AnimatedElement
              key={d.label}
              animate={animate}
              element="rect"
              x={x}
              y={y}
              width={xScale.bandwidth()}
              height={Math.max(0, innerHeight - y)}
              fill={palette[0]}
              fillOpacity={0.8}
              rx={1}
              onMouseMove={(e: React.MouseEvent) => handleMouseMove(e, i as any, { label: d.label, detail: `${formatVal(d.value ?? 0)} (${d.cumPct.toFixed(1)}%)` })}
              onMouseLeave={handleMouseLeave}
            />
          );
        })}
        {/* Cumulative % line */}
        <LinePath
          data={paretoData}
          x={d => (xScale(d.label) ?? 0) + xScale.bandwidth() / 2}
          y={d => y2Scale(d.cumPct) as number}
          stroke={mergedStyles.accent}
          strokeWidth={2}
          curve={curveMonotoneX}
        />
        {paretoData.map((d, i) => (
          <AnimatedElement
            key={`dot-${i}`}
            animate={animate}
            element="circle"
            cx={(xScale(d.label) ?? 0) + xScale.bandwidth() / 2}
            cy={y2Scale(d.cumPct) as number}
            r={3}
            fill={mergedStyles.accent}
            stroke="#fff"
            strokeWidth={1}
          />
        ))}
      </CartesianFrame>
      <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
        {(d) => (<div><strong>{d.label}</strong><div>{d.detail}</div></div>)}
      </ChartTooltip>
    </div>
  );
}
