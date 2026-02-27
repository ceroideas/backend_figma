"use client";

import { useMemo } from "react";
import { ztris } from "@/lib/ztris-palette";

interface ScatterPlotProps {
  xs: number[];
  ys: number[];
  xLabel: string;
  yLabel: string;
  width: number;
  height: number;
  color?: string;
  /** Indices to highlight in a different color (e.g. tail samples) */
  highlightIndices?: Set<number>;
  highlightColor?: string;
  /** Show linear regression line */
  showRegression?: boolean;
}

const MARGIN = { top: 16, right: 16, bottom: 36, left: 52 };

export function ScatterPlot({
  xs,
  ys,
  xLabel,
  yLabel,
  width,
  height,
  color = ztris.teal[500],
  highlightIndices,
  highlightColor = ztris.negative,
  showRegression = false,
}: ScatterPlotProps) {
  const innerW = width - MARGIN.left - MARGIN.right;
  const innerH = height - MARGIN.top - MARGIN.bottom;

  const { xMin, xMax, yMin, yMax, xScale, yScale, regrLine } = useMemo(() => {
    if (xs.length === 0)
      return {
        xMin: 0, xMax: 1, yMin: 0, yMax: 1,
        xScale: (_: number) => 0,
        yScale: (_: number) => 0,
        regrLine: null,
      };

    let xMin = Infinity, xMax = -Infinity, yMin = Infinity, yMax = -Infinity;
    for (let i = 0; i < xs.length; i++) {
      if (xs[i] < xMin) xMin = xs[i];
      if (xs[i] > xMax) xMax = xs[i];
      if (ys[i] < yMin) yMin = ys[i];
      if (ys[i] > yMax) yMax = ys[i];
    }

    // Add 5% padding
    const xPad = (xMax - xMin) * 0.05 || 1;
    const yPad = (yMax - yMin) * 0.05 || 1;
    xMin -= xPad; xMax += xPad;
    yMin -= yPad; yMax += yPad;

    const xScale = (v: number) => ((v - xMin) / (xMax - xMin)) * innerW;
    const yScale = (v: number) => innerH - ((v - yMin) / (yMax - yMin)) * innerH;

    let regrLine: { x1: number; y1: number; x2: number; y2: number } | null = null;
    if (showRegression && xs.length > 2) {
      const n = xs.length;
      let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
      for (let i = 0; i < n; i++) {
        sumX += xs[i]; sumY += ys[i];
        sumXY += xs[i] * ys[i]; sumX2 += xs[i] * xs[i];
      }
      const denom = n * sumX2 - sumX * sumX;
      if (Math.abs(denom) > 1e-10) {
        const slope = (n * sumXY - sumX * sumY) / denom;
        const intercept = (sumY - slope * sumX) / n;
        regrLine = {
          x1: xScale(xMin + xPad), y1: yScale(slope * (xMin + xPad) + intercept),
          x2: xScale(xMax - xPad), y2: yScale(slope * (xMax - xPad) + intercept),
        };
      }
    }

    return { xMin, xMax, yMin, yMax, xScale, yScale, regrLine };
  }, [xs, ys, innerW, innerH, showRegression]);

  // Generate tick values
  const xTicks = useMemo(() => {
    const count = Math.min(5, Math.floor(innerW / 80));
    return Array.from({ length: count + 1 }, (_, i) => xMin + (i * (xMax - xMin)) / count);
  }, [xMin, xMax, innerW]);

  const yTicks = useMemo(() => {
    const count = Math.min(5, Math.floor(innerH / 50));
    return Array.from({ length: count + 1 }, (_, i) => yMin + (i * (yMax - yMin)) / count);
  }, [yMin, yMax, innerH]);

  if (width < 100 || height < 80) return null;

  const fmt = (v: number) => {
    if (Math.abs(v) >= 1000000) return `${(v / 1000000).toFixed(1)}M`;
    if (Math.abs(v) >= 1000) return `${(v / 1000).toFixed(1)}k`;
    return v.toFixed(1);
  };

  // Downsample if too many points
  const maxPoints = 2000;
  const step = xs.length > maxPoints ? Math.ceil(xs.length / maxPoints) : 1;

  return (
    <svg width={width} height={height}>
      <g transform={`translate(${MARGIN.left},${MARGIN.top})`}>
        {/* Grid lines */}
        {yTicks.map((t, i) => (
          <line
            key={`yg-${i}`}
            x1={0} x2={innerW}
            y1={yScale(t)} y2={yScale(t)}
            stroke="#e5e5e5" strokeWidth={0.5}
          />
        ))}

        {/* Regression line */}
        {regrLine && (
          <line
            x1={regrLine.x1} y1={regrLine.y1}
            x2={regrLine.x2} y2={regrLine.y2}
            stroke={color}
            strokeWidth={1.5}
            strokeDasharray="4 3"
            opacity={0.6}
          />
        )}

        {/* Points */}
        {xs.map((_, i) => {
          if (i % step !== 0) return null;
          const isHighlighted = highlightIndices?.has(i);
          return (
            <circle
              key={i}
              cx={xScale(xs[i])}
              cy={yScale(ys[i])}
              r={1.5}
              fill={isHighlighted ? highlightColor : color}
              opacity={isHighlighted ? 0.6 : 0.25}
            />
          );
        })}

        {/* X axis */}
        <line x1={0} x2={innerW} y1={innerH} y2={innerH} stroke="#d4d4d4" />
        {xTicks.map((t, i) => (
          <text
            key={`xt-${i}`}
            x={xScale(t)} y={innerH + 14}
            textAnchor="middle"
            fontSize={9} fill="#a3a3a3" fontFamily="monospace"
          >
            {fmt(t)}
          </text>
        ))}
        <text
          x={innerW / 2} y={innerH + 30}
          textAnchor="middle"
          fontSize={10} fill="#737373" fontWeight={500}
        >
          {xLabel}
        </text>

        {/* Y axis */}
        <line x1={0} x2={0} y1={0} y2={innerH} stroke="#d4d4d4" />
        {yTicks.map((t, i) => (
          <text
            key={`yt-${i}`}
            x={-8} y={yScale(t) + 3}
            textAnchor="end"
            fontSize={9} fill="#a3a3a3" fontFamily="monospace"
          >
            {fmt(t)}
          </text>
        ))}
        <text
          x={-MARGIN.left + 12} y={innerH / 2}
          textAnchor="middle"
          fontSize={10} fill="#737373" fontWeight={500}
          transform={`rotate(-90, ${-MARGIN.left + 12}, ${innerH / 2})`}
        >
          {yLabel}
        </text>
      </g>
    </svg>
  );
}
