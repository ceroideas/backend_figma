"use client";

import { useMemo, useState } from "react";

interface WaterfallData {
  labels: string[];
  values: number[];
  measures: string[];
}

interface Props {
  data: WaterfallData;
}

const fmt = (v: number) =>
  v.toLocaleString("de-DE", { maximumFractionDigits: 0 });

export function InlineWaterfall({ data }: Props) {
  const { labels, values, measures } = data;
  const n = labels.length;
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const bars = useMemo(() => {
    const result: {
      label: string;
      top: number;
      bottom: number;
      value: number;
      measure: string;
    }[] = [];

    let running = 0;
    for (let i = 0; i < n; i++) {
      const m = measures[i];
      const v = values[i];

      if (m === "absolute" || m === "total") {
        result.push({
          label: labels[i],
          top: Math.max(v, 0),
          bottom: Math.min(v, 0),
          value: v,
          measure: m,
        });
        running = v;
      } else {
        const start = running;
        const end = running + v;
        result.push({
          label: labels[i],
          top: Math.max(start, end),
          bottom: Math.min(start, end),
          value: v,
          measure: m,
        });
        running = end;
      }
    }
    return result;
  }, [labels, values, measures, n]);

  const allTops = bars.map((b) => b.top);
  const allBottoms = bars.map((b) => b.bottom);
  const yMax = Math.max(...allTops);
  const yMin = Math.min(...allBottoms);
  const yRange = yMax - yMin || 1;
  const yPad = yRange * 0.22;
  const domainTop = yMax + yPad;
  const domainBottom = yMin - yPad * 0.6;
  const domainRange = domainTop - domainBottom;

  // Layout — generous proportions
  const marginLeft = 80;
  const marginRight = 24;
  const marginTop = 48;
  const marginBottom = 76;
  const chartWidth = 1100;
  const chartHeight = 520;
  const plotW = chartWidth - marginLeft - marginRight;
  const plotH = chartHeight - marginTop - marginBottom;
  const bandW = plotW / n;
  const barPad = 0.24;
  const barW = bandW * (1 - barPad);

  const toY = (v: number) =>
    marginTop + ((domainTop - v) / domainRange) * plotH;

  // Y ticks
  const tickCount = 5;
  const tickStep = domainRange / tickCount;
  const ticks: number[] = [];
  for (let i = 0; i <= tickCount; i++)
    ticks.push(domainBottom + tickStep * i);

  const getBarFill = (bar: (typeof bars)[0]) => {
    if (bar.measure === "absolute") return "#171717";
    if (bar.measure === "total") return "#171717";
    return bar.value >= 0 ? "url(#wf-pos)" : "url(#wf-neg)";
  };

  return (
    <div className="rounded-3xl border border-neutral-200/60 bg-white shadow-sm overflow-hidden">
      <div
        className="w-full"
        style={{ aspectRatio: `${chartWidth}/${chartHeight}` }}
      >
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-full"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="wf-pos" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.7" />
            </linearGradient>
            <linearGradient id="wf-neg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#dc2626" stopOpacity="0.7" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {ticks.map((t, i) => (
            <g key={i}>
              <line
                x1={marginLeft}
                x2={chartWidth - marginRight}
                y1={toY(t)}
                y2={toY(t)}
                stroke="#f5f5f5"
                strokeWidth={1}
              />
              <text
                x={marginLeft - 12}
                y={toY(t)}
                textAnchor="end"
                dominantBaseline="middle"
                fontSize={12}
                fill="#a3a3a3"
                fontFamily="'Inter', system-ui"
                fontWeight={500}
              >
                {fmt(t)}
              </text>
            </g>
          ))}

          {/* Zero line */}
          {domainBottom < 0 && domainTop > 0 && (
            <line
              x1={marginLeft}
              x2={chartWidth - marginRight}
              y1={toY(0)}
              y2={toY(0)}
              stroke="#d4d4d4"
              strokeWidth={1}
            />
          )}

          {/* Bars + connectors */}
          {bars.map((bar, i) => {
            const x = marginLeft + bandW * i + (bandW - barW) / 2;
            const y1v = toY(bar.top);
            const y2v = toY(bar.bottom);
            const barH = Math.max(y2v - y1v, 3);
            const fill = getBarFill(bar);
            const isHovered = hoveredIdx === i;
            const isEndpoint =
              bar.measure === "absolute" || bar.measure === "total";

            // Connector from previous bar
            const prevBar = i > 0 ? bars[i - 1] : null;
            const connector =
              i > 0 && prevBar && bar.measure !== "absolute"
                ? (() => {
                    const prevM = measures[i - 1];
                    const connLevel =
                      prevM === "absolute" || prevM === "total"
                        ? prevBar.top
                        : prevBar.value >= 0
                          ? prevBar.top
                          : prevBar.bottom;
                    const connY = toY(connLevel);
                    return (
                      <line
                        x1={
                          marginLeft +
                          bandW * (i - 1) +
                          (bandW + barW) / 2
                        }
                        x2={x}
                        y1={connY}
                        y2={connY}
                        stroke="#e5e5e5"
                        strokeWidth={1}
                        strokeDasharray="4 3"
                      />
                    );
                  })()
                : null;

            // Value label position
            const labelY =
              bar.value >= 0 || isEndpoint ? y1v - 10 : y2v + 18;

            return (
              <g
                key={i}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                style={{ cursor: "default" }}
              >
                {connector}
                <rect
                  x={x}
                  y={y1v}
                  width={barW}
                  height={barH}
                  fill={fill}
                  rx={5}
                  opacity={isHovered ? 0.8 : 1}
                  className="transition-opacity duration-150"
                />
                {/* Value label */}
                <text
                  x={x + barW / 2}
                  y={labelY}
                  textAnchor="middle"
                  fontSize={13}
                  fontWeight={600}
                  fontFamily="'Inter', system-ui"
                  fill={
                    isEndpoint
                      ? "#171717"
                      : bar.value >= 0
                        ? "#059669"
                        : "#dc2626"
                  }
                >
                  {!isEndpoint && bar.value >= 0 ? "+" : ""}
                  {fmt(bar.value)}
                </text>
                {/* X-axis label */}
                <text
                  x={marginLeft + bandW * i + bandW / 2}
                  y={chartHeight - marginBottom + 20}
                  textAnchor="middle"
                  fontSize={isEndpoint ? 13 : 12}
                  fontWeight={isEndpoint ? 600 : 500}
                  fill={isEndpoint ? "#171717" : "#737373"}
                  fontFamily="'Inter', system-ui"
                >
                  {bar.label.length > 20
                    ? bar.label.slice(0, 19) + "…"
                    : bar.label}
                </text>
                {/* Hover tooltip */}
                {isHovered && !isEndpoint && (
                  <g>
                    <rect
                      x={x + barW / 2 - 60}
                      y={y1v - 38}
                      width={120}
                      height={24}
                      rx={6}
                      fill="#171717"
                      opacity={0.9}
                    />
                    <text
                      x={x + barW / 2}
                      y={y1v - 22}
                      textAnchor="middle"
                      fontSize={11}
                      fontWeight={600}
                      fill="#ffffff"
                      fontFamily="'Inter', system-ui"
                    >
                      {bar.value >= 0 ? "+" : ""}
                      {fmt(bar.value)} €
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
