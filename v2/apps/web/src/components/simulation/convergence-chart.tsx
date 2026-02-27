"use client";

import { useMemo } from "react";
import { Group } from "@visx/group";
import { scaleLinear } from "@visx/scale";
import { LinePath } from "@visx/shape";
import { AxisLeft, AxisBottom } from "@visx/axis";
import { curveMonotoneX } from "@visx/curve";

interface ConvergenceCheckpoint {
  n: number;
  mean: number;
  meanCV: number;
  var5?: number;
  varCV?: number;
}

interface ConvergenceChartProps {
  history: ConvergenceCheckpoint[];
  cvTarget?: number;
  width: number;
  height: number;
}

export function ConvergenceChart({ history, cvTarget = 0.01, width, height }: ConvergenceChartProps) {
  const margin = { top: 20, right: 60, bottom: 40, left: 70 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const { xScale, yMeanScale, yCvScale } = useMemo(() => {
    if (!history.length) {
      return {
        xScale: scaleLinear({ domain: [0, 1], range: [0, innerW] }),
        yMeanScale: scaleLinear({ domain: [0, 1], range: [innerH, 0] }),
        yCvScale: scaleLinear({ domain: [0, 1], range: [innerH, 0] }),
      };
    }

    const ns = history.map((h) => h.n);
    const means = history.map((h) => h.mean);
    const cvs = history.map((h) => h.meanCV).filter((v) => isFinite(v));

    return {
      xScale: scaleLinear({
        domain: [Math.min(...ns), Math.max(...ns)],
        range: [0, innerW],
      }),
      yMeanScale: scaleLinear({
        domain: [Math.min(...means) * 0.95, Math.max(...means) * 1.05],
        range: [innerH, 0],
        nice: true,
      }),
      yCvScale: scaleLinear({
        domain: [0, Math.max(...cvs, cvTarget * 2) * 1.2],
        range: [innerH, 0],
        nice: true,
      }),
    };
  }, [history, cvTarget, innerW, innerH]);

  // Find convergence point
  const convergedAt = useMemo(() => {
    return history.find((h) => h.meanCV <= cvTarget)?.n ?? null;
  }, [history, cvTarget]);

  if (innerW <= 0 || innerH <= 0 || !history.length) return null;

  return (
    <svg width={width} height={height}>
      <Group left={margin.left} top={margin.top}>
        {/* Left axis — Mean */}
        <AxisLeft
          scale={yMeanScale}
          numTicks={5}
          tickLabelProps={() => ({
            fill: "#14b8a6",
            fontSize: 9,
            textAnchor: "end",
            dx: -4,
          })}
        />

        {/* Right axis — CV */}
        <AxisLeft
          scale={yCvScale}
          left={innerW}
          numTicks={5}
          tickLabelProps={() => ({
            fill: "#6366f1",
            fontSize: 9,
            textAnchor: "start",
            dx: 4,
          })}
        />

        {/* Bottom axis */}
        <AxisBottom
          scale={xScale}
          top={innerH}
          numTicks={6}
          tickFormat={(v) => `${(Number(v) / 1000).toFixed(0)}k`}
          tickLabelProps={() => ({
            fill: "#9ca3af",
            fontSize: 9,
            textAnchor: "middle",
            dy: 4,
          })}
        />

        {/* CV target line */}
        <line
          x1={0}
          x2={innerW}
          y1={yCvScale(cvTarget)}
          y2={yCvScale(cvTarget)}
          stroke="#6366f1"
          strokeWidth={1}
          strokeDasharray="4,3"
          opacity={0.5}
        />

        {/* Running mean line */}
        <LinePath
          data={history}
          x={(d) => xScale(d.n)}
          y={(d) => yMeanScale(d.mean)}
          stroke="#14b8a6"
          strokeWidth={2}
          curve={curveMonotoneX}
        />

        {/* CV line */}
        <LinePath
          data={history.filter((d) => isFinite(d.meanCV))}
          x={(d) => xScale(d.n)}
          y={(d) => yCvScale(d.meanCV)}
          stroke="#6366f1"
          strokeWidth={1.5}
          curve={curveMonotoneX}
        />

        {/* Convergence marker */}
        {convergedAt !== null && (
          <>
            <line
              x1={xScale(convergedAt)}
              x2={xScale(convergedAt)}
              y1={0}
              y2={innerH}
              stroke="#10b981"
              strokeWidth={1}
              strokeDasharray="3,3"
            />
            <circle
              cx={xScale(convergedAt)}
              cy={yCvScale(cvTarget)}
              r={4}
              fill="#10b981"
              stroke="#fff"
              strokeWidth={2}
            />
          </>
        )}
      </Group>

      {/* Legend */}
      <Group left={margin.left + 10} top={8}>
        <rect width={12} height={3} fill="#14b8a6" rx={1} />
        <text x={16} y={4} fontSize={9} fill="#6b7280">
          Running Mean
        </text>
        <rect x={100} width={12} height={3} fill="#6366f1" rx={1} />
        <text x={116} y={4} fontSize={9} fill="#6b7280">
          Mean CV
        </text>
        {convergedAt !== null && (
          <>
            <circle cx={210} cy={2} r={3} fill="#10b981" />
            <text x={218} y={4} fontSize={9} fill="#6b7280">
              Converged at {convergedAt.toLocaleString("de-DE")}
            </text>
          </>
        )}
      </Group>
    </svg>
  );
}
