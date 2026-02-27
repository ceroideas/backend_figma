"use client";

import { useMemo } from "react";

interface HistogramChartProps {
  samples: number[];
  color: string;
  width: number;
  height: number;
}

const MARGIN = { top: 16, right: 16, bottom: 36, left: 52 };

const fmt = (v: number) =>
  v.toLocaleString("de-DE", { maximumFractionDigits: 0 });

const fmtFull = (v: number) =>
  v.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function HistogramChart({ samples, color, width, height }: HistogramChartProps) {
  const { bins, quartiles, maxCount, min, max, binWidth } = useMemo(() => {
    if (!samples.length) return { bins: [], quartiles: { q1: 0, q2: 0, q3: 0 }, maxCount: 0, min: 0, max: 0, binWidth: 1 };

    const sorted = [...samples].sort((a, b) => a - b);
    const n = sorted.length;
    const binCount = Math.min(30, Math.ceil(Math.sqrt(n)));
    const sMin = sorted[0];
    const sMax = sorted[n - 1];
    const bw = (sMax - sMin) / binCount || 1;

    const bins = Array.from({ length: binCount }, (_, i) => ({
      x0: sMin + bw * i,
      x1: sMin + bw * (i + 1),
      mid: sMin + bw * (i + 0.5),
      count: 0,
    }));

    for (const v of sorted) {
      const idx = Math.min(Math.floor((v - sMin) / bw), binCount - 1);
      bins[idx].count++;
    }

    return {
      bins,
      quartiles: {
        q1: sorted[Math.floor(n * 0.25)],
        q2: sorted[Math.floor(n * 0.5)],
        q3: sorted[Math.floor(n * 0.75)],
      },
      maxCount: Math.max(...bins.map((b) => b.count)),
      min: sMin,
      max: sMax,
      binWidth: bw,
    };
  }, [samples]);

  // Y-axis ticks — must be before any early return to preserve hook order
  const yTicks = useMemo(() => {
    if (!maxCount) return [0];
    const count = 5;
    const step = Math.ceil(maxCount / count);
    const ticks: number[] = [];
    for (let i = 0; i <= count; i++) {
      const t = step * i;
      if (t <= maxCount || i === 0) ticks.push(t);
    }
    if (ticks[ticks.length - 1] < maxCount) ticks.push(maxCount);
    return ticks;
  }, [maxCount]);

  if (!bins.length || width < 100 || height < 80) return null;

  const innerW = width - MARGIN.left - MARGIN.right;
  const innerH = height - MARGIN.top - MARGIN.bottom;
  const barW = innerW / bins.length;
  const gap = Math.max(1, barW * 0.08);
  const range = max - min || 1;

  // Y scale
  const yScale = (count: number) => innerH - (count / (maxCount || 1)) * innerH;

  // X position for a value
  const xForValue = (v: number) => ((v - min) / range) * innerW;

  // X-axis labels (show ~6-8 evenly spaced)
  const xLabelStep = Math.max(1, Math.floor(bins.length / 7));

  const quartileLines = [
    { value: quartiles.q1, label: "Q1 (25%)" },
    { value: quartiles.q2, label: "Median" },
    { value: quartiles.q3, label: "Q3 (75%)" },
  ];

  return (
    <svg width={width} height={height} className="select-none">
      <g transform={`translate(${MARGIN.left}, ${MARGIN.top})`}>
        {/* Grid lines */}
        {yTicks.map((t) => (
          <line
            key={`grid-${t}`}
            x1={0}
            x2={innerW}
            y1={yScale(t)}
            y2={yScale(t)}
            stroke="#e5e5e5"
            strokeDasharray="3 3"
          />
        ))}

        {/* Bars */}
        {bins.map((bin, i) => {
          const barH = innerH - yScale(bin.count);
          return (
            <rect
              key={i}
              x={i * barW + gap / 2}
              y={yScale(bin.count)}
              width={Math.max(0, barW - gap)}
              height={Math.max(0, barH)}
              fill={color}
              rx={2}
              opacity={0.85}
            />
          );
        })}

        {/* Quartile lines */}
        {quartileLines.map(({ value, label }) => {
          const x = xForValue(value);
          if (x < 0 || x > innerW) return null;
          return (
            <g key={label}>
              <line
                x1={x}
                x2={x}
                y1={0}
                y2={innerH}
                stroke="#0f766e"
                strokeWidth={1.5}
                strokeDasharray="6 3"
                opacity={0.8}
              />
              {/* Label background */}
              <rect
                x={x - 28}
                y={-2}
                width={56}
                height={16}
                rx={4}
                fill="#0f766e"
                opacity={0.9}
              />
              <text
                x={x}
                y={10}
                textAnchor="middle"
                fontSize={9}
                fontWeight={600}
                fill="#ffffff"
              >
                {label}
              </text>
              {/* Value label at bottom */}
              <text
                x={x}
                y={innerH + 12}
                textAnchor="middle"
                fontSize={8}
                fill="#0f766e"
                fontWeight={500}
              >
                {fmtFull(value)}
              </text>
            </g>
          );
        })}

        {/* Y-axis labels */}
        {yTicks.map((t) => (
          <text
            key={`y-${t}`}
            x={-8}
            y={yScale(t) + 3.5}
            textAnchor="end"
            fontSize={10}
            fill="#a3a3a3"
          >
            {t}
          </text>
        ))}

        {/* X-axis labels */}
        {bins.map((bin, i) =>
          i % xLabelStep === 0 ? (
            <text
              key={`x-${i}`}
              x={i * barW + barW / 2}
              y={innerH + 26}
              textAnchor="middle"
              fontSize={9}
              fill="#a3a3a3"
            >
              {fmt(bin.mid)}
            </text>
          ) : null
        )}
      </g>
    </svg>
  );
}
