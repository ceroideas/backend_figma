import React, { useMemo } from 'react';
import { Group } from '@visx/group';
import { Bar } from '@visx/shape';
import { LinePath, AreaClosed, Line } from '@visx/shape';
import { Pie } from '@visx/shape';
import { Circle } from '@visx/shape';
import { scaleBand, scaleLinear, scaleOrdinal } from '@visx/scale';
import { AxisBottom, AxisLeft } from '@visx/axis';
import { GridRows } from '@visx/grid';
import { curveMonotoneX } from '@visx/curve';
import { motion } from 'framer-motion';
import { tokens, seriesPalette } from '@core/theme/tokens';
import { chartTheme } from '@core/theme/chartTheme';
import type { DataPoint, RenderableChartType } from './types';

interface DynamicChartProps {
  chartType: RenderableChartType;
  title: string;
  data: DataPoint[];
  width?: number;
  height?: number;
}

const MARGIN = { top: 20, right: 16, bottom: 36, left: 44 };

export function DynamicChart({
  chartType,
  title,
  data,
  width = 360,
  height = 220,
}: DynamicChartProps) {
  const innerW = Math.max(width - MARGIN.left - MARGIN.right, 0);
  const innerH = Math.max(height - MARGIN.top - MARGIN.bottom, 0);

  return (
    <div style={{ width, fontFamily: tokens.fonts.ui }}>
      <p style={{
        margin: '0 0 6px 0',
        fontSize: 12,
        fontWeight: 600,
        color: tokens.colors.textPrimary,
        letterSpacing: '-0.01em',
      }}>
        {title}
      </p>
      <svg width={width} height={height}>
        {chartType === 'donut' ? (
          <DonutInner data={data} width={width} height={height} />
        ) : (
          <Group left={MARGIN.left} top={MARGIN.top}>
            {chartType === 'bar' && <BarInner data={data} width={innerW} height={innerH} />}
            {chartType === 'horizontalbar' && <HBarInner data={data} width={innerW} height={innerH} />}
            {chartType === 'line' && <LineInner data={data} width={innerW} height={innerH} />}
            {chartType === 'area' && <AreaInner data={data} width={innerW} height={innerH} />}
            {chartType === 'scatter' && <ScatterInner data={data} width={innerW} height={innerH} />}
            {chartType === 'histogram' && <HistogramInner data={data} width={innerW} height={innerH} />}
            {chartType === 'treemap' && <TreemapInner data={data} width={innerW} height={innerH} />}
            {chartType === 'radar' && <RadarInner data={data} width={innerW} height={innerH} />}
            {chartType === 'waterfall' && <WaterfallInner data={data} width={innerW} height={innerH} />}
            {chartType === 'lollipop' && <LollipopInner data={data} width={innerW} height={innerH} />}
            {chartType === 'slope' && <SlopeInner data={data} width={innerW} height={innerH} />}
          </Group>
        )}
      </svg>
    </div>
  );
}

/* ── Bar Chart ─────────────────────────────────────── */
function BarInner({ data, width, height }: { data: DataPoint[]; width: number; height: number }) {
  const xScale = useMemo(() => scaleBand({ domain: data.map(d => d.label), range: [0, width], padding: 0.3 }), [data, width]);
  const yScale = useMemo(() => scaleLinear({ domain: [0, Math.max(...data.map(d => d.value)) * 1.1], range: [height, 0], nice: true }), [data, height]);

  return (
    <>
      <GridRows scale={yScale} width={width} stroke={chartTheme.grid.stroke} strokeOpacity={0.6} numTicks={4} />
      {data.map((d, i) => {
        const bw = xScale.bandwidth();
        const bh = height - (yScale(d.value) ?? 0);
        const bx = xScale(d.label) ?? 0;
        const by = yScale(d.value) ?? 0;
        return (
          <motion.rect
            key={d.label}
            x={bx} y={height} width={bw} height={0}
            fill={seriesPalette[i % seriesPalette.length]}
            rx={2}
            animate={{ y: by, height: bh }}
            transition={{ duration: 0.5, delay: i * 0.06, ease: 'easeOut' }}
          />
        );
      })}
      <AxisBottom top={height} scale={xScale} tickStroke="transparent" stroke="transparent"
        tickLabelProps={() => ({ fill: tokens.colors.textMuted, fontSize: 10, fontFamily: tokens.fonts.ui, textAnchor: 'middle' as const })} />
      <AxisLeft scale={yScale} tickStroke="transparent" stroke="transparent" numTicks={4}
        tickLabelProps={() => ({ fill: tokens.colors.textMuted, fontSize: 10, fontFamily: tokens.fonts.ui, textAnchor: 'end' as const, dx: -4 })} />
    </>
  );
}

/* ── Horizontal Bar Chart ──────────────────────────── */
function HBarInner({ data, width, height }: { data: DataPoint[]; width: number; height: number }) {
  const sorted = useMemo(() => [...data].sort((a, b) => b.value - a.value), [data]);
  const yScale = useMemo(() => scaleBand({ domain: sorted.map(d => d.label), range: [0, height], padding: 0.3 }), [sorted, height]);
  const xScale = useMemo(() => scaleLinear({ domain: [0, Math.max(...sorted.map(d => d.value)) * 1.1], range: [0, width], nice: true }), [sorted, width]);

  return (
    <>
      {sorted.map((d, i) => {
        const bw = xScale(d.value) ?? 0;
        const by = yScale(d.label) ?? 0;
        return (
          <motion.rect
            key={d.label}
            x={0} y={by} width={0} height={yScale.bandwidth()}
            fill={seriesPalette[i % seriesPalette.length]}
            rx={2}
            animate={{ width: bw }}
            transition={{ duration: 0.5, delay: i * 0.06, ease: 'easeOut' }}
          />
        );
      })}
      <AxisLeft scale={yScale} tickStroke="transparent" stroke="transparent"
        tickLabelProps={() => ({ fill: tokens.colors.textMuted, fontSize: 10, fontFamily: tokens.fonts.ui, textAnchor: 'end' as const, dx: -4 })} />
    </>
  );
}

/* ── Donut Chart ───────────────────────────────────── */
function DonutInner({ data, width, height }: { data: DataPoint[]; width: number; height: number }) {
  const radius = Math.min(width, height) / 2 - 10;
  const innerRadius = radius * 0.55;
  const cx = width / 2;
  const cy = height / 2;
  const colorScale = scaleOrdinal({ domain: data.map(d => d.label), range: seriesPalette });

  return (
    <Group top={cy} left={cx}>
      <Pie data={data} pieValue={d => d.value} outerRadius={radius} innerRadius={innerRadius} padAngle={0.02}>
        {pie =>
          pie.arcs.map((arc, i) => {
            const path = pie.path(arc) ?? '';
            return (
              <motion.path
                key={arc.data.label}
                d={path}
                fill={colorScale(arc.data.label)}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
              />
            );
          })
        }
      </Pie>
    </Group>
  );
}

/* ── Line Chart ────────────────────────────────────── */
function LineInner({ data, width, height }: { data: DataPoint[]; width: number; height: number }) {
  const xScale = useMemo(() => scaleLinear({ domain: [0, data.length - 1], range: [0, width] }), [data, width]);
  const yScale = useMemo(() => scaleLinear({ domain: [0, Math.max(...data.map(d => d.value)) * 1.1], range: [height, 0], nice: true }), [data, height]);

  return (
    <>
      <GridRows scale={yScale} width={width} stroke={chartTheme.grid.stroke} strokeOpacity={0.6} numTicks={4} />
      <motion.g initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}>
        <LinePath
          data={data}
          x={(_, i) => xScale(i) ?? 0}
          y={d => yScale(d.value) ?? 0}
          stroke={tokens.colors.series.blue}
          strokeWidth={2.5}
          curve={curveMonotoneX}
        />
      </motion.g>
      {data.map((d, i) => (
        <motion.circle
          key={i}
          cx={xScale(i) ?? 0}
          cy={yScale(d.value) ?? 0}
          r={3.5}
          fill={tokens.colors.series.blue}
          stroke="#fff"
          strokeWidth={1.5}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.3 + i * 0.05 }}
        />
      ))}
      <AxisBottom top={height} scale={xScale} tickStroke="transparent" stroke="transparent" numTicks={Math.min(data.length, 8)}
        tickFormat={(v) => data[v as number]?.label ?? ''}
        tickLabelProps={() => ({ fill: tokens.colors.textMuted, fontSize: 10, fontFamily: tokens.fonts.ui, textAnchor: 'middle' as const })} />
      <AxisLeft scale={yScale} tickStroke="transparent" stroke="transparent" numTicks={4}
        tickLabelProps={() => ({ fill: tokens.colors.textMuted, fontSize: 10, fontFamily: tokens.fonts.ui, textAnchor: 'end' as const, dx: -4 })} />
    </>
  );
}

/* ── Area Chart ────────────────────────────────────── */
function AreaInner({ data, width, height }: { data: DataPoint[]; width: number; height: number }) {
  const xScale = useMemo(() => scaleLinear({ domain: [0, data.length - 1], range: [0, width] }), [data, width]);
  const yScale = useMemo(() => scaleLinear({ domain: [0, Math.max(...data.map(d => d.value)) * 1.1], range: [height, 0], nice: true }), [data, height]);

  const clipId = useMemo(() => `chat-area-clip-${Math.random().toString(36).slice(2)}`, []);

  return (
    <>
      <GridRows scale={yScale} width={width} stroke={chartTheme.grid.stroke} strokeOpacity={0.6} numTicks={4} />
      <defs>
        <linearGradient id="chat-area-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={tokens.colors.series.teal} stopOpacity={0.3} />
          <stop offset="100%" stopColor={tokens.colors.series.teal} stopOpacity={0.02} />
        </linearGradient>
        <clipPath id={clipId}>
          <motion.rect x={0} y={0} width={0} height={height}
            animate={{ width }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <AreaClosed
          data={data}
          x={(_, i) => xScale(i) ?? 0}
          y={d => yScale(d.value) ?? 0}
          yScale={yScale}
          fill="url(#chat-area-fill)"
          curve={curveMonotoneX}
        />
        <LinePath
          data={data}
          x={(_, i) => xScale(i) ?? 0}
          y={d => yScale(d.value) ?? 0}
          stroke={tokens.colors.series.teal}
          strokeWidth={2}
          curve={curveMonotoneX}
        />
      </g>
      <AxisBottom top={height} scale={xScale} tickStroke="transparent" stroke="transparent" numTicks={Math.min(data.length, 8)}
        tickFormat={(v) => data[v as number]?.label ?? ''}
        tickLabelProps={() => ({ fill: tokens.colors.textMuted, fontSize: 10, fontFamily: tokens.fonts.ui, textAnchor: 'middle' as const })} />
      <AxisLeft scale={yScale} tickStroke="transparent" stroke="transparent" numTicks={4}
        tickLabelProps={() => ({ fill: tokens.colors.textMuted, fontSize: 10, fontFamily: tokens.fonts.ui, textAnchor: 'end' as const, dx: -4 })} />
    </>
  );
}

/* ── Scatter Plot ──────────────────────────────────── */
function ScatterInner({ data, width, height }: { data: DataPoint[]; width: number; height: number }) {
  const xScale = useMemo(() => scaleLinear({ domain: [0, data.length - 1], range: [0, width] }), [data, width]);
  const yScale = useMemo(() => scaleLinear({ domain: [0, Math.max(...data.map(d => d.value)) * 1.1], range: [height, 0], nice: true }), [data, height]);

  return (
    <>
      <GridRows scale={yScale} width={width} stroke={chartTheme.grid.stroke} strokeOpacity={0.6} numTicks={4} />
      {data.map((d, i) => (
        <motion.circle
          key={i}
          cx={xScale(i) ?? 0}
          cy={yScale(d.value) ?? 0}
          r={5}
          fill={seriesPalette[i % seriesPalette.length]}
          fillOpacity={0.8}
          stroke="#fff"
          strokeWidth={1}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: i * 0.04 }}
        />
      ))}
      <AxisBottom top={height} scale={xScale} tickStroke="transparent" stroke="transparent" numTicks={Math.min(data.length, 8)}
        tickFormat={(v) => data[v as number]?.label ?? ''}
        tickLabelProps={() => ({ fill: tokens.colors.textMuted, fontSize: 10, fontFamily: tokens.fonts.ui, textAnchor: 'middle' as const })} />
      <AxisLeft scale={yScale} tickStroke="transparent" stroke="transparent" numTicks={4}
        tickLabelProps={() => ({ fill: tokens.colors.textMuted, fontSize: 10, fontFamily: tokens.fonts.ui, textAnchor: 'end' as const, dx: -4 })} />
    </>
  );
}

/* ── Histogram ─────────────────────────────────────── */
function HistogramInner({ data, width, height }: { data: DataPoint[]; width: number; height: number }) {
  const values = data.map(d => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const binCount = Math.min(8, Math.ceil(Math.sqrt(values.length)));
  const binWidth = (max - min) / binCount || 1;

  const bins = useMemo(() => {
    const b = Array.from({ length: binCount }, (_, i) => ({
      x0: min + i * binWidth,
      x1: min + (i + 1) * binWidth,
      count: 0,
    }));
    for (const v of values) {
      const idx = Math.min(Math.floor((v - min) / binWidth), binCount - 1);
      b[idx].count++;
    }
    return b;
  }, [data]);

  const xScale = useMemo(() => scaleLinear({ domain: [min, max], range: [0, width] }), [min, max, width]);
  const yScale = useMemo(() => scaleLinear({ domain: [0, Math.max(...bins.map(b => b.count)) * 1.1], range: [height, 0], nice: true }), [bins, height]);

  return (
    <>
      <GridRows scale={yScale} width={width} stroke={chartTheme.grid.stroke} strokeOpacity={0.6} numTicks={4} />
      {bins.map((bin, i) => {
        const bx = xScale(bin.x0) ?? 0;
        const bw = (xScale(bin.x1) ?? 0) - bx - 1;
        const by = yScale(bin.count) ?? 0;
        const bh = height - by;
        return (
          <motion.rect
            key={i}
            x={bx} y={height} width={Math.max(bw, 0)} height={0}
            fill={tokens.colors.series.blue}
            fillOpacity={0.85}
            animate={{ y: by, height: bh }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
          />
        );
      })}
      <AxisBottom top={height} scale={xScale} tickStroke="transparent" stroke="transparent" numTicks={binCount}
        tickLabelProps={() => ({ fill: tokens.colors.textMuted, fontSize: 10, fontFamily: tokens.fonts.ui, textAnchor: 'middle' as const })} />
      <AxisLeft scale={yScale} tickStroke="transparent" stroke="transparent" numTicks={4}
        tickLabelProps={() => ({ fill: tokens.colors.textMuted, fontSize: 10, fontFamily: tokens.fonts.ui, textAnchor: 'end' as const, dx: -4 })} />
    </>
  );
}

/* ── Treemap ───────────────────────────────────────── */
function TreemapInner({ data, width, height }: { data: DataPoint[]; width: number; height: number }) {
  const total = data.reduce((s, d) => s + Math.abs(d.value), 0) || 1;

  // Simple squarified-ish layout: sort by value, lay out in rows
  const sorted = useMemo(() => [...data].sort((a, b) => Math.abs(b.value) - Math.abs(a.value)), [data]);
  const rects = useMemo(() => {
    const result: Array<{ x: number; y: number; w: number; h: number; label: string; value: number }> = [];
    let x = 0, y = 0, rowH = 0, rowW = width;
    let remaining = total;

    for (const d of sorted) {
      const fraction = Math.abs(d.value) / total;
      const area = fraction * width * height;

      // Decide if new row
      if (x > 0 && x + area / Math.max(rowH, 1) > rowW * 1.2) {
        y += rowH;
        x = 0;
        rowH = 0;
      }

      const w = rowH > 0
        ? Math.min(area / rowH, rowW - x)
        : Math.min(fraction * rowW / 0.4, rowW - x);
      const h = rowH > 0 ? rowH : Math.min(area / Math.max(w, 1), height - y);

      if (rowH === 0) rowH = h;

      result.push({ x, y, w: Math.max(w, 0), h: Math.max(h, 0), label: d.label, value: d.value });
      x += w;
      remaining -= Math.abs(d.value);
    }
    return result;
  }, [sorted, width, height, total]);

  return (
    <>
      {rects.map((r, i) => (
        <React.Fragment key={r.label}>
          <motion.rect
            x={r.x} y={r.y + height} width={r.w - 1} height={Math.max(r.h - 1, 0)}
            fill={seriesPalette[i % seriesPalette.length]}
            fillOpacity={0.85}
            rx={2}
            animate={{ y: r.y }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
          />
          {r.w > 30 && r.h > 16 && (
            <motion.text
              x={r.x + r.w / 2}
              y={r.y + r.h / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#fff"
              fontSize={9}
              fontFamily={tokens.fonts.ui}
              fontWeight={600}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.3 + i * 0.05 }}
            >
              {r.label.length > 8 ? r.label.slice(0, 7) + '…' : r.label}
            </motion.text>
          )}
        </React.Fragment>
      ))}
    </>
  );
}

/* ── Radar Chart ───────────────────────────────────── */
function RadarInner({ data, width, height }: { data: DataPoint[]; width: number; height: number }) {
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(cx, cy) - 8;
  const maxVal = Math.max(...data.map(d => d.value)) * 1.1 || 1;
  const angleSlice = (2 * Math.PI) / data.length;

  const points = data.map((d, i) => {
    const angle = i * angleSlice - Math.PI / 2;
    const r = (d.value / maxVal) * radius;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  });

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

  // Grid rings
  const rings = [0.25, 0.5, 0.75, 1];

  return (
    <>
      {/* Grid */}
      {rings.map(r => {
        const ringPoints = data.map((_, i) => {
          const angle = i * angleSlice - Math.PI / 2;
          const rr = r * radius;
          return `${cx + rr * Math.cos(angle)},${cy + rr * Math.sin(angle)}`;
        });
        return (
          <polygon
            key={r}
            points={ringPoints.join(' ')}
            fill="none"
            stroke={chartTheme.grid.stroke}
            strokeOpacity={0.5}
          />
        );
      })}
      {/* Axes */}
      {data.map((d, i) => {
        const angle = i * angleSlice - Math.PI / 2;
        return (
          <React.Fragment key={i}>
            <line
              x1={cx} y1={cy}
              x2={cx + radius * Math.cos(angle)}
              y2={cy + radius * Math.sin(angle)}
              stroke={chartTheme.grid.stroke}
              strokeOpacity={0.4}
            />
            <text
              x={cx + (radius + 10) * Math.cos(angle)}
              y={cy + (radius + 10) * Math.sin(angle)}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={tokens.colors.textMuted}
              fontSize={9}
              fontFamily={tokens.fonts.ui}
            >
              {d.label.length > 6 ? d.label.slice(0, 5) + '…' : d.label}
            </text>
          </React.Fragment>
        );
      })}
      {/* Data polygon */}
      <motion.path
        d={pathD}
        fill={tokens.colors.series.blue}
        fillOpacity={0.2}
        stroke={tokens.colors.series.blue}
        strokeWidth={2}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        style={{ transformOrigin: `${cx}px ${cy}px` }}
      />
      {/* Dots */}
      {points.map((p, i) => (
        <motion.circle
          key={i}
          cx={p.x} cy={p.y} r={3.5}
          fill={tokens.colors.series.blue}
          stroke="#fff"
          strokeWidth={1.5}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.3 + i * 0.05 }}
        />
      ))}
    </>
  );
}

/* ── Waterfall Chart ───────────────────────────────── */
function WaterfallInner({ data, width, height }: { data: DataPoint[]; width: number; height: number }) {
  const cumulative = useMemo(() => {
    let running = 0;
    return data.map(d => {
      const start = running;
      running += d.value;
      return { ...d, start, end: running };
    });
  }, [data]);

  const allValues = cumulative.flatMap(c => [c.start, c.end]);
  const minVal = Math.min(0, ...allValues);
  const maxVal = Math.max(...allValues) * 1.1;

  const xScale = useMemo(() => scaleBand({ domain: data.map(d => d.label), range: [0, width], padding: 0.25 }), [data, width]);
  const yScale = useMemo(() => scaleLinear({ domain: [minVal, maxVal], range: [height, 0], nice: true }), [minVal, maxVal, height]);

  return (
    <>
      <GridRows scale={yScale} width={width} stroke={chartTheme.grid.stroke} strokeOpacity={0.6} numTicks={4} />
      {cumulative.map((d, i) => {
        const bx = xScale(d.label) ?? 0;
        const bw = xScale.bandwidth();
        const y1 = yScale(Math.max(d.start, d.end)) ?? 0;
        const y2 = yScale(Math.min(d.start, d.end)) ?? 0;
        const bh = Math.max(y2 - y1, 1);
        const isPositive = d.value >= 0;

        return (
          <React.Fragment key={d.label}>
            <motion.rect
              x={bx} y={height} width={bw} height={0}
              fill={isPositive ? tokens.colors.positive : tokens.colors.negative}
              rx={2}
              animate={{ y: y1, height: bh }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
            />
            {/* Connector line */}
            {i < cumulative.length - 1 && (
              <motion.line
                x1={bx + bw}
                y1={yScale(d.end) ?? 0}
                x2={(xScale(data[i + 1].label) ?? 0)}
                y2={yScale(d.end) ?? 0}
                stroke={tokens.colors.textMuted}
                strokeWidth={1}
                strokeDasharray="3,2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                transition={{ duration: 0.3, delay: 0.3 + i * 0.06 }}
              />
            )}
          </React.Fragment>
        );
      })}
      <AxisBottom top={height} scale={xScale} tickStroke="transparent" stroke="transparent"
        tickLabelProps={() => ({ fill: tokens.colors.textMuted, fontSize: 10, fontFamily: tokens.fonts.ui, textAnchor: 'middle' as const })} />
      <AxisLeft scale={yScale} tickStroke="transparent" stroke="transparent" numTicks={4}
        tickLabelProps={() => ({ fill: tokens.colors.textMuted, fontSize: 10, fontFamily: tokens.fonts.ui, textAnchor: 'end' as const, dx: -4 })} />
    </>
  );
}

/* ── Lollipop Chart ────────────────────────────────── */
function LollipopInner({ data, width, height }: { data: DataPoint[]; width: number; height: number }) {
  const sorted = useMemo(() => [...data].sort((a, b) => b.value - a.value), [data]);
  const yScale = useMemo(() => scaleBand({ domain: sorted.map(d => d.label), range: [0, height], padding: 0.4 }), [sorted, height]);
  const xScale = useMemo(() => scaleLinear({ domain: [0, Math.max(...sorted.map(d => d.value)) * 1.1], range: [0, width], nice: true }), [sorted, width]);

  return (
    <>
      <GridRows scale={yScale} width={width} stroke={chartTheme.grid.stroke} strokeOpacity={0.3} />
      {sorted.map((d, i) => {
        const cy = (yScale(d.label) ?? 0) + yScale.bandwidth() / 2;
        const cx = xScale(d.value) ?? 0;
        return (
          <React.Fragment key={d.label}>
            <motion.line
              x1={0} y1={cy} x2={0} y2={cy}
              stroke={seriesPalette[i % seriesPalette.length]}
              strokeWidth={2}
              animate={{ x2: cx }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
            />
            <motion.circle
              cx={0} cy={cy} r={5}
              fill={seriesPalette[i % seriesPalette.length]}
              stroke="#fff"
              strokeWidth={1.5}
              animate={{ cx }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
            />
          </React.Fragment>
        );
      })}
      <AxisLeft scale={yScale} tickStroke="transparent" stroke="transparent"
        tickLabelProps={() => ({ fill: tokens.colors.textMuted, fontSize: 10, fontFamily: tokens.fonts.ui, textAnchor: 'end' as const, dx: -4 })} />
    </>
  );
}

/* ── Slope Chart ───────────────────────────────────── */
function SlopeInner({ data, width, height }: { data: DataPoint[]; width: number; height: number }) {
  // Slope chart: show first half vs second half as two columns
  const mid = Math.ceil(data.length / 2);
  const left = data.slice(0, mid);
  const right = data.slice(mid);
  const paired = left.map((l, i) => ({
    label: l.label,
    left: l.value,
    right: right[i]?.value ?? l.value,
    rightLabel: right[i]?.label ?? l.label,
  }));

  const allVals = paired.flatMap(p => [p.left, p.right]);
  const minVal = Math.min(...allVals) * 0.9;
  const maxVal = Math.max(...allVals) * 1.1;
  const yScale = scaleLinear({ domain: [minVal, maxVal], range: [height - 10, 10] });

  const leftX = 40;
  const rightX = width - 40;

  return (
    <>
      {/* Column labels */}
      <text x={leftX} y={0} textAnchor="middle" fill={tokens.colors.textMuted} fontSize={10} fontFamily={tokens.fonts.ui} fontWeight={600}>Before</text>
      <text x={rightX} y={0} textAnchor="middle" fill={tokens.colors.textMuted} fontSize={10} fontFamily={tokens.fonts.ui} fontWeight={600}>After</text>
      {/* Lines */}
      {paired.map((p, i) => {
        const y1 = yScale(p.left) ?? 0;
        const y2 = yScale(p.right) ?? 0;
        const color = seriesPalette[i % seriesPalette.length];
        const increased = p.right >= p.left;

        return (
          <React.Fragment key={p.label}>
            <motion.line
              x1={leftX} y1={y1} x2={leftX} y2={y1}
              stroke={color}
              strokeWidth={2}
              animate={{ x2: rightX, y2: y2 }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
            />
            <motion.circle
              cx={leftX} cy={y1} r={4}
              fill={color} stroke="#fff" strokeWidth={1.5}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: i * 0.08 }}
            />
            <motion.circle
              cx={rightX} cy={y2} r={4}
              fill={color} stroke="#fff" strokeWidth={1.5}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.3 + i * 0.08 }}
            />
            {/* Labels */}
            <motion.text
              x={leftX - 8} y={y1}
              textAnchor="end" dominantBaseline="middle"
              fill={tokens.colors.textMuted} fontSize={9} fontFamily={tokens.fonts.ui}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 0.2 + i * 0.05 }}
            >
              {p.label}
            </motion.text>
          </React.Fragment>
        );
      })}
    </>
  );
}
