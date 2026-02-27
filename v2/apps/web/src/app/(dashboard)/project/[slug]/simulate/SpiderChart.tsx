"use client";

import { useMemo } from "react";
import { Group } from "@visx/group";
import { scaleLinear } from "@visx/scale";
import { LinePath } from "@visx/shape";
import { AxisLeft, AxisBottom } from "@visx/axis";
import { curveMonotoneX } from "@visx/curve";

interface SpiderChartProps {
  samples: number[];
  csvData: Record<string, number>[];
  nodeNames: string[];
  color: string;
  width: number;
  height: number;
}

export function SpiderChart({ samples, csvData, nodeNames, color, width, height }: SpiderChartProps) {
  const margin = { top: 20, right: 20, bottom: 40, left: 60 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const sweepData = useMemo(() => {
    if (!csvData.length || !nodeNames.length) return [];

    // For each input node, sweep from P10 to P90 while holding others at median
    const topNodes = nodeNames.slice(0, 6); // limit to 6 for readability
    const percentiles = [10, 20, 30, 40, 50, 60, 70, 80, 90];

    return topNodes.map((nodeName) => {
      const nodeValues = csvData.map((row) => Number(row[nodeName])).filter((v) => !isNaN(v)).sort((a, b) => a - b);
      const n = nodeValues.length;
      if (n === 0) return { nodeName, points: [] };

      // Get median values for all other nodes
      const medians: Record<string, number> = {};
      for (const name of nodeNames) {
        const vals = csvData.map((r) => Number(r[name])).filter((v) => !isNaN(v)).sort((a, b) => a - b);
        medians[name] = vals[Math.floor(vals.length / 2)] ?? 0;
      }

      // For each percentile of this node, find the average output
      const points = percentiles.map((pct) => {
        const idx = Math.floor(n * pct / 100);
        const nodeVal = nodeValues[Math.min(idx, n - 1)];

        // Find iterations where this node is near this percentile value
        const tolerance = Math.abs(nodeValues[Math.floor(n * 0.9)] - nodeValues[Math.floor(n * 0.1)]) * 0.1 || 1;
        const nearbyRows = csvData.filter((row) => Math.abs(Number(row[nodeName]) - nodeVal) <= tolerance);

        let avgOutput = 0;
        if (nearbyRows.length > 0) {
          avgOutput = nearbyRows.reduce((sum, row) => sum + Number(row._result ?? 0), 0) / nearbyRows.length;
        }

        return { pct, nodeVal, output: avgOutput };
      });

      return { nodeName, points };
    });
  }, [csvData, nodeNames]);

  if (!sweepData.length || innerW <= 0 || innerH <= 0) return null;

  const allOutputs = sweepData.flatMap((d) => d.points.map((p) => p.output));
  const outputMin = Math.min(...allOutputs);
  const outputMax = Math.max(...allOutputs);

  const xScale = scaleLinear({ domain: [10, 90], range: [0, innerW] });
  const yScale = scaleLinear({ domain: [outputMin, outputMax], range: [innerH, 0], nice: true });

  const colors = ["#14b8a6", "#6366f1", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

  return (
    <svg width={width} height={height}>
      <Group left={margin.left} top={margin.top}>
        <AxisLeft scale={yScale} numTicks={5} tickLabelProps={() => ({ fill: "#9ca3af", fontSize: 10, textAnchor: "end" as const, dx: -4 })} />
        <AxisBottom scale={xScale} top={innerH} numTicks={9} tickFormat={(v) => `P${v}`} tickLabelProps={() => ({ fill: "#9ca3af", fontSize: 10, textAnchor: "middle" as const, dy: 4 })} />

        {sweepData.map((series, i) => (
          <LinePath
            key={series.nodeName}
            data={series.points}
            x={(d) => xScale(d.pct)}
            y={(d) => yScale(d.output)}
            stroke={colors[i % colors.length]}
            strokeWidth={2}
            curve={curveMonotoneX}
          />
        ))}
      </Group>

      {/* Legend */}
      <Group left={margin.left + 10} top={margin.top + 5}>
        {sweepData.map((series, i) => (
          <Group key={series.nodeName} top={i * 16}>
            <rect width={12} height={3} fill={colors[i % colors.length]} rx={1} />
            <text x={16} y={4} fontSize={10} fill="#6b7280">{series.nodeName}</text>
          </Group>
        ))}
      </Group>
    </svg>
  );
}
