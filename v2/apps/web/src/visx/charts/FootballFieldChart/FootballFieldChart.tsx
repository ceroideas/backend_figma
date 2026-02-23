import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { currentSharePrice, resolveData } from './FootballFieldChart.data';
import type { ValuationMethod } from './FootballFieldChart.data';
import { createFootballFieldStyles } from './FootballFieldChart.styles';
import { createFootballFieldChartMotion, barVariants as __barVariants_default, midpointVariants as __midpointVariants_default, lineVariants as __lineVariants_default } from './FootballFieldChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

function formatBillions(v: number): string {
  return `$${v.toFixed(1)}B`;
}

export function FootballFieldChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createFootballFieldStyles,
    createMotion: createFootballFieldChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const midpointVariants = (motionResult?.midpointVariants ?? __midpointVariants_default) as typeof __midpointVariants_default;
  const lineVariants = (motionResult?.lineVariants ?? __lineVariants_default) as typeof __lineVariants_default;

  const { valuationData: __data, yDomain, xDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ method: string; low: number; mid: number; high: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const { margin, axis, grid, bar, midpoint, referenceLine, label, series } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const yScale = scaleBand({
    domain: yDomain,
    range: [0, innerHeight],
    padding: 0.35,
  });

  const xScale = scaleLinear({
    domain: xDomain,
    range: [0, innerWidth],
    nice: true,
  });

  const bandHeight = yScale.bandwidth();
  const seriesColors = Object.values(series);

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width} height={height} margin={margin}
        xScale={xScale} yScale={yScale}
        axis={axis} grid={grid}
        useSmartAxis
        showGridColumns
        numTicksX={6}
        tickFormatX={((v: unknown) => `$${Number(v)}B`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
          {/* Current share price reference line */}
          {(() => {
            const refX = xScale(currentSharePrice);
            return (
              <>
                <AnimatedElement
                  animate={animate}
                  element="line"
                  x1={refX}
                  y1={-8}
                  x2={refX}
                  y2={innerHeight}
                  stroke={referenceLine.stroke}
                  strokeWidth={referenceLine.strokeWidth}
                  strokeDasharray={referenceLine.strokeDasharray}
                  variants={lineVariants}
                />
                <text
                  x={refX}
                  y={-12}
                  textAnchor="middle"
                  fontSize={label.fontSize}
                  fontFamily={label.fontFamily}
                  fill={referenceLine.stroke}
                  fontWeight={600}
                >
                  Current: {formatBillions(currentSharePrice)}
                </text>
              </>
            );
          })()}

          {/* Range bars */}
          {__data.map((d, i) => {
            const y = yScale(d.method) ?? 0;
            const x1 = xScale(d.low);
            const x2 = xScale(d.high);
            const barW = x2 - x1;
            const midX = xScale(d.mid);
            const color = seriesColors[i % seriesColors.length];
            const isHovered = hoveredIndex === i;

            return (
              <React.Fragment key={`range-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={x1}
                  y={y + (bandHeight - bar.height) / 2}
                  width={barW}
                  height={bar.height}
                  rx={bar.borderRadius}
                  fill={color}
                  opacity={isHovered ? 1 : bar.opacity}
                  variants={barVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, { method: d.method, low: d.low, mid: d.mid, high: d.high })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />

                {/* Midpoint marker */}
                <AnimatedElement
                  animate={animate}
                  element="circle"
                  cx={midX}
                  cy={y + bandHeight / 2}
                  r={midpoint.radius}
                  fill={color}
                  stroke={midpoint.stroke}
                  strokeWidth={midpoint.strokeWidth}
                  variants={midpointVariants}
                  custom={i}
                />

                {/* Low value label */}
                <text
                  x={x1 - 4}
                  y={y + bandHeight / 2}
                  textAnchor="end"
                  dominantBaseline="central"
                  fontSize={label.fontSize}
                  fontFamily={label.fontFamily}
                  fill={label.color}
                >
                  {formatBillions(d.low)}
                </text>

                {/* High value label */}
                <text
                  x={x2 + 4}
                  y={y + bandHeight / 2}
                  textAnchor="start"
                  dominantBaseline="central"
                  fontSize={label.fontSize}
                  fontFamily={label.fontFamily}
                  fill={label.color}
                >
                  {formatBillions(d.high)}
                </text>
              </React.Fragment>
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => xScale(v as number) ?? null,
              resolveY: (v) => {
                if (typeof v === 'string') {
                  const bandY = yScale(v);
                  return bandY != null ? bandY + bandHeight / 2 : null;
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
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.method}</div>
            <div>Low: {formatBillions(data.low)}</div>
            <div>Mid: {formatBillions(data.mid)}</div>
            <div>High: {formatBillions(data.high)}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
