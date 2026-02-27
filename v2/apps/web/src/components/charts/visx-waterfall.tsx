"use client";

import { useMemo, useState } from "react";
import { scaleBand, scaleLinear } from "@visx/scale";
import { AxisBottom, AxisLeft } from "@visx/axis";
import { GridRows } from "@visx/grid";
import { Group } from "@visx/group";
import { ParentSize } from "@visx/responsive";
import { ztris } from "@/lib/ztris-palette";

interface WaterfallData {
  labels: string[];
  values: number[];
  measures: string[];
}

interface VisxWaterfallProps {
  data: WaterfallData;
  height?: number;
}

const fmt = (v: number) =>
  v.toLocaleString("de-DE", { maximumFractionDigits: 0 });

function WaterfallInner({
  data,
  width,
  height,
}: {
  data: WaterfallData;
  width: number;
  height: number;
}) {
  const { labels, values, measures } = data;
  const n = labels.length;
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const margin = { top: 40, right: 20, bottom: 80, left: 70 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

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

  const yMax = Math.max(...bars.map((b) => b.top));
  const yMin = Math.min(...bars.map((b) => b.bottom));
  const yRange = yMax - yMin || 1;
  const yPad = yRange * 0.15;

  const xScale = useMemo(
    () =>
      scaleBand<string>({
        domain: labels,
        range: [0, innerWidth],
        padding: 0.25,
      }),
    [labels, innerWidth]
  );

  const yScale = useMemo(
    () =>
      scaleLinear<number>({
        domain: [yMin - yPad * 0.5, yMax + yPad],
        range: [innerHeight, 0],
        nice: true,
      }),
    [yMin, yMax, yPad, innerHeight]
  );

  const getBarColor = (bar: (typeof bars)[0], idx: number) => {
    if (idx === 0) return ztris.teal[500];
    if (bar.measure === "absolute") return ztris.teal[500];
    if (bar.measure === "total") return "#a3a3a3";
    return bar.value >= 0 ? ztris.positive : ztris.negative;
  };

  return (
    <svg width={width} height={height}>
      <Group left={margin.left} top={margin.top}>
        <GridRows
          scale={yScale}
          width={innerWidth}
          stroke="#e5e5e5"
          strokeOpacity={0.7}
          strokeDasharray="2 3"
        />

        {bars.map((bar, i) => {
          const x = xScale(labels[i]) ?? 0;
          const bw = xScale.bandwidth();
          const y1 = yScale(bar.top);
          const y2 = yScale(bar.bottom);
          const barH = Math.max(y2 - y1, 2);
          const color = getBarColor(bar, i);
          const isHovered = hoveredIdx === i;

          // Connector line from previous bar
          const prevBar = i > 0 ? bars[i - 1] : null;
          const connector =
            i > 0 && prevBar
              ? (() => {
                  const prevM = measures[i - 1];
                  const connLevel =
                    prevM === "absolute" || prevM === "total"
                      ? prevBar.top
                      : prevBar.value >= 0
                        ? prevBar.top
                        : prevBar.bottom;
                  const connY = yScale(connLevel);
                  const prevX = (xScale(labels[i - 1]) ?? 0) + bw;
                  return (
                    <line
                      x1={prevX}
                      x2={x}
                      y1={connY}
                      y2={connY}
                      stroke="#d4d4d4"
                      strokeWidth={0.75}
                      strokeDasharray="3 2"
                    />
                  );
                })()
              : null;

          const labelY = bar.value >= 0 ? y1 - 6 : y2 + 13;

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
                y={y1}
                width={bw}
                height={barH}
                fill={color}
                rx={3}
                opacity={isHovered ? 0.85 : 1}
              />
              <text
                x={x + bw / 2}
                y={labelY}
                textAnchor="middle"
                fontSize={11}
                fontWeight={600}
                fontFamily="'Inter', system-ui"
                fill={bar.measure ? "#171717" : color}
              >
                {bar.measure ? "" : bar.value >= 0 ? "+" : ""}
                {fmt(bar.value)}
              </text>
            </g>
          );
        })}

        <AxisBottom
          top={innerHeight}
          scale={xScale}
          stroke="#e5e5e5"
          tickStroke="transparent"
          tickLabelProps={() => ({
            fill: "#737373",
            fontSize: 11,
            textAnchor: "middle" as const,
            fontFamily: "'Inter', system-ui",
          })}
          tickFormat={(v) =>
            String(v).length > 16 ? String(v).slice(0, 15) + "\u2026" : String(v)
          }
        />
        <AxisLeft
          scale={yScale}
          stroke="#e5e5e5"
          tickStroke="transparent"
          tickLabelProps={() => ({
            fill: "#a3a3a3",
            fontSize: 11,
            textAnchor: "end" as const,
            fontFamily: "'Inter', system-ui",
          })}
          tickFormat={(v) => fmt(Number(v))}
        />
      </Group>
    </svg>
  );
}

export function VisxWaterfall({ data, height = 700 }: VisxWaterfallProps) {
  return (
    <div style={{ width: "100%", height }}>
      <ParentSize>
        {({ width: w, height: h }) =>
          w > 0 && h > 0 ? (
            <WaterfallInner data={data} width={w} height={h} />
          ) : null
        }
      </ParentSize>
    </div>
  );
}
