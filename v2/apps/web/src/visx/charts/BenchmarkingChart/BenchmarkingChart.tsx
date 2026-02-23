import React from 'react';
import { scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, CartesianFrame } from '@core/components';
import { resolveData, getMetricDomain } from './BenchmarkingChart.data';
import type { BenchmarkMetric } from './BenchmarkingChart.data';
import { createBenchmarkingStyles } from './BenchmarkingChart.styles';
import { createBenchmarkingChartMotion, bandVariants as __bandVariants_default, dotVariants as __dotVariants_default, labelVariants as __labelVariants_default } from './BenchmarkingChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function BenchmarkingChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createBenchmarkingStyles,
    createMotion: createBenchmarkingChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const bandVariants = (motionResult?.bandVariants ?? __bandVariants_default) as typeof __bandVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const { benchmarkData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<BenchmarkMetric>();

  const { margin, axis, peerBand, medianTick, yourDot, aboveMedian, belowMedian, metricLabel, valueLabel } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const dummyXScale = scaleLinear({ domain: [0, 1], range: [0, innerWidth] });
  const dummyYScale = scaleLinear({ domain: [0, 1], range: [innerHeight, 0] });

  const rowCount = __data.length;
  const rowHeight = innerHeight / rowCount;
  const bandH = peerBand.height;

  return (
    <div style={{ position: 'relative' }}>
      <CartesianFrame
        width={width} height={height} margin={margin}
        xScale={dummyXScale} yScale={dummyYScale}
        axis={axis} grid={{ stroke: 'transparent', strokeOpacity: 0, strokeDasharray: '' }}
        useSmartAxis
        baseline={false}
        hideAxisLine
        hideTicks
        numTicksX={0}
        numTicksY={0}
      >
          {__data.map((d, i) => {
            const cy = i * rowHeight + rowHeight / 2;
            const domain = getMetricDomain(d);
            const xScale = scaleLinear({ domain, range: [0, innerWidth] });

            const bandX = xScale(d.p25);
            const bandW = xScale(d.p75) - bandX;
            const medianX = xScale(d.median);
            const yourX = xScale(d.yourValue);
            const isAbove = d.metric === 'Net Debt/EBITDA'
              ? d.yourValue <= d.median
              : d.yourValue >= d.median;
            const dotColor = isAbove ? aboveMedian : belowMedian;

            return (
              <g key={`row-${uid}-${i}`}>
                {/* Metric label */}
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={-8}
                  y={cy}
                  textAnchor="end"
                  dominantBaseline="middle"
                  fill={metricLabel.fill}
                  fontSize={metricLabel.fontSize}
                  fontFamily={metricLabel.fontFamily}
                  fontWeight={metricLabel.fontWeight}
                  variants={labelVariants}
                  custom={i}
                >
                  {d.metric}
                </AnimatedElement>

                {/* Peer range band (25th-75th) */}
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={bandX}
                  y={cy - bandH / 2}
                  width={bandW}
                  height={bandH}
                  rx={bandH / 2}
                  fill={peerBand.fill}
                  opacity={peerBand.opacity}
                  variants={bandVariants}
                  custom={i}
                  style={{ transformOrigin: `${bandX}px ${cy}px` }}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, d)
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Median tick mark */}
                <line
                  x1={medianX}
                  y1={cy - medianTick.height / 2}
                  x2={medianX}
                  y2={cy + medianTick.height / 2}
                  stroke={medianTick.stroke}
                  strokeWidth={medianTick.strokeWidth}
                />

                {/* Your company dot */}
                <AnimatedElement
                  animate={animate}
                  element="circle"
                  cx={yourX}
                  cy={cy}
                  r={yourDot.radius}
                  fill={dotColor}
                  stroke={yourDot.stroke}
                  strokeWidth={yourDot.strokeWidth}
                  variants={dotVariants}
                  custom={i}
                  style={{ transformOrigin: `${yourX}px ${cy}px`, cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, i, d)
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Value label next to dot */}
                <text
                  x={yourX + yourDot.radius + 6}
                  y={cy}
                  dominantBaseline="middle"
                  fill={valueLabel.fill}
                  fontSize={valueLabel.fontSize}
                  fontFamily={valueLabel.fontFamily}
                  pointerEvents="none"
                >
                  {d.yourValue}{d.unit}
                </text>

                {/* Separator line */}
                {i < rowCount - 1 && (
                  <line
                    x1={0}
                    y1={(i + 1) * rowHeight}
                    x2={innerWidth}
                    y2={(i + 1) * rowHeight}
                    stroke={axis.baselineStroke}
                    strokeWidth={axis.baselineWidth}
                    strokeOpacity={0.5}
                  />
                )}
              </g>
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const lastMetric = __data[__data.length - 1];
            const lastDomain = lastMetric ? getMetricDomain(lastMetric) : [0, 100] as [number, number];
            const globalXScale = scaleLinear({ domain: lastDomain, range: [0, innerWidth] });
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                if (typeof v === 'number') return globalXScale(v) ?? null;
                return null;
              },
              resolveY: (v) => {
                if (typeof v === 'number') {
                  const rowIdx = Math.min(Math.max(0, Math.round(v)), rowCount - 1);
                  return rowIdx * rowHeight + rowHeight / 2;
                }
                return null;
              },
            };
            return (
              <AnnotationLayer
                annotations={annotations}
                resolver={resolver}
                animate={animate}
                editorActive={editorActive}
                selectedId={selectedAnnotationId}
                onSelect={onAnnotationSelect}
              />
            );
          })()}
      </CartesianFrame>
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.metric}</div>
            <div>Your Value: {data.yourValue}{data.unit}</div>
            <div>Peer Median: {data.median}{data.unit}</div>
            <div>Peer Range: {data.p25}–{data.p75}{data.unit}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
