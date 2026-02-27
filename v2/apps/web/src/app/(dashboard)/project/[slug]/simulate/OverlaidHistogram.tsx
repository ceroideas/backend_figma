"use client";

import { useMemo } from "react";
import { Group } from "@visx/group";
import { scaleLinear, scaleBand } from "@visx/scale";
import { AxisLeft, AxisBottom } from "@visx/axis";
import { Bar } from "@visx/shape";

interface OverlaidHistogramProps {
  samplesA: number[];
  samplesB: number[];
  colorA: string;
  colorB: string;
  labelA: string;
  labelB: string;
  width: number;
  height: number;
}

function computeBins(samples: number[], min: number, max: number, binCount: number) {
  const binWidth = (max - min) / binCount || 1;
  const bins = Array.from({ length: binCount }, (_, i) => ({
    x0: min + binWidth * i,
    x1: min + binWidth * (i + 1),
    count: 0,
  }));
  for (const v of samples) {
    const idx = Math.min(Math.floor((v - min) / binWidth), binCount - 1);
    if (idx >= 0) bins[idx].count++;
  }
  // Normalize to density
  const total = samples.length;
  return bins.map((b) => ({
    ...b,
    density: total > 0 ? b.count / total : 0,
  }));
}

export function OverlaidHistogram({
  samplesA,
  samplesB,
  colorA,
  colorB,
  labelA,
  labelB,
  width,
  height,
}: OverlaidHistogramProps) {
  const margin = { top: 20, right: 20, bottom: 40, left: 60 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const { binsA, binsB, xScale, yScale } = useMemo(() => {
    const all = [...samplesA, ...samplesB];
    if (!all.length) {
      return {
        binsA: [],
        binsB: [],
        xScale: scaleLinear({ domain: [0, 1], range: [0, innerW] }),
        yScale: scaleLinear({ domain: [0, 1], range: [innerH, 0] }),
      };
    }

    const min = Math.min(...all);
    const max = Math.max(...all);
    const binCount = Math.min(30, Math.ceil(Math.sqrt(Math.max(samplesA.length, samplesB.length))));

    const bA = computeBins(samplesA, min, max, binCount);
    const bB = computeBins(samplesB, min, max, binCount);

    const maxDensity = Math.max(...bA.map((b) => b.density), ...bB.map((b) => b.density));

    return {
      binsA: bA,
      binsB: bB,
      xScale: scaleLinear({ domain: [min, max], range: [0, innerW] }),
      yScale: scaleLinear({ domain: [0, maxDensity * 1.1], range: [innerH, 0], nice: true }),
    };
  }, [samplesA, samplesB, innerW, innerH]);

  if (innerW <= 0 || innerH <= 0) return null;

  const barWidth = binsA.length > 0 ? Math.max(1, innerW / binsA.length - 1) : 10;

  return (
    <svg width={width} height={height}>
      <Group left={margin.left} top={margin.top}>
        <AxisLeft
          scale={yScale}
          numTicks={5}
          tickLabelProps={() => ({ fill: "#9ca3af", fontSize: 9, textAnchor: "end", dx: -4 })}
        />
        <AxisBottom
          scale={xScale}
          top={innerH}
          numTicks={8}
          tickLabelProps={() => ({ fill: "#9ca3af", fontSize: 9, textAnchor: "middle", dy: 4 })}
        />

        {/* Distribution A */}
        {binsA.map((bin, i) => (
          <Bar
            key={`a-${i}`}
            x={xScale(bin.x0)}
            y={yScale(bin.density)}
            width={barWidth * 0.45}
            height={Math.max(0, innerH - yScale(bin.density))}
            fill={colorA}
            opacity={0.7}
            rx={1}
          />
        ))}

        {/* Distribution B (offset) */}
        {binsB.map((bin, i) => (
          <Bar
            key={`b-${i}`}
            x={xScale(bin.x0) + barWidth * 0.45}
            y={yScale(bin.density)}
            width={barWidth * 0.45}
            height={Math.max(0, innerH - yScale(bin.density))}
            fill={colorB}
            opacity={0.7}
            rx={1}
          />
        ))}
      </Group>

      {/* Legend */}
      <Group left={margin.left + 10} top={8}>
        <rect width={12} height={8} fill={colorA} opacity={0.7} rx={1} />
        <text x={16} y={8} fontSize={10} fill="#6b7280">{labelA}</text>
        <rect x={120} width={12} height={8} fill={colorB} opacity={0.7} rx={1} />
        <text x={136} y={8} fontSize={10} fill="#6b7280">{labelB}</text>
      </Group>
    </svg>
  );
}
