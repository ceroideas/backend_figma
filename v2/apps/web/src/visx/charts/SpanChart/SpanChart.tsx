import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getCity, getMin, getMax, getAvg, getRange, resolveData } from './SpanChart.data';
import { createSpanStyles } from './SpanChart.styles';
import { createSpanChartMotion, spanVariants as __spanVariants_default, tickVariants as __tickVariants_default, dotVariants as __dotVariants_default } from './SpanChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface TooltipData {
  city: string;
  min: number;
  max: number;
  avg: number;
  range: number;
}

export function SpanChart({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createSpanStyles,
    createMotion: createSpanChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const spanVariants = (motionResult?.spanVariants ?? __spanVariants_default) as typeof __spanVariants_default;
  const tickVariants = (motionResult?.tickVariants ?? __tickVariants_default) as typeof __tickVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const { spanData: __data, yDomain, xDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, span } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const yScale = scaleBand({
    domain: yDomain,
    range: [0, innerHeight],
    padding: 0.3,
  });

  const xScale = scaleLinear({
    domain: xDomain,
    range: [0, innerWidth],
    nice: true,
  });

  const bandHeight = yScale.bandwidth();
  const barHeight = bandHeight * 0.5;

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width} height={height} margin={margin}
        xScale={xScale} yScale={yScale}
        axis={axis} grid={grid}
        useSmartAxis
        showGridColumns
        numTicksX={6}
        tickFormatX={((v: unknown) => `${v}\u00b0C`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
          {__data.map((d, i) => {
            const yPos = (yScale(getCity(d)) ?? 0) + bandHeight / 2;
            const x1 = xScale(getMin(d));
            const x2 = xScale(getMax(d));
            const xAvg = xScale(getAvg(d));
            const spanWidth = x2 - x1;
            const isHovered = hoveredIndex === i;

            const tooltipPayload: TooltipData = {
              city: getCity(d),
              min: getMin(d),
              max: getMax(d),
              avg: getAvg(d),
              range: getRange(d),
            };

            return (
              <g key={`span-${uid}-${i}`}>
                {/* Span bar (min to max) */}
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={x1}
                  y={yPos - barHeight / 2}
                  width={spanWidth}
                  height={barHeight}
                  fill={span.barColor}
                  opacity={isHovered ? 0.6 : span.barOpacity}
                  stroke={span.strokeColor}
                  strokeWidth={span.strokeWidth}
                  rx={2}
                  variants={spanVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, tooltipPayload)
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
                {/* Min tick mark */}
                <AnimatedElement
                  animate={animate}
                  element="line"
                  x1={x1}
                  y1={yPos - span.tickHeight / 2}
                  x2={x1}
                  y2={yPos + span.tickHeight / 2}
                  stroke={span.tickColor}
                  strokeWidth={span.tickWidth}
                  variants={tickVariants}
                  custom={i}
                  pointerEvents="none"
                />
                {/* Max tick mark */}
                <AnimatedElement
                  animate={animate}
                  element="line"
                  x1={x2}
                  y1={yPos - span.tickHeight / 2}
                  x2={x2}
                  y2={yPos + span.tickHeight / 2}
                  stroke={span.tickColor}
                  strokeWidth={span.tickWidth}
                  variants={tickVariants}
                  custom={i}
                  pointerEvents="none"
                />
                {/* Avg dot */}
                <AnimatedElement
                  animate={animate}
                  element="circle"
                  cx={xAvg}
                  cy={yPos}
                  r={span.avgDotRadius}
                  fill={span.avgDotColor}
                  opacity={isHovered ? 1 : 0.9}
                  variants={dotVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, i, tooltipPayload)
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
              </g>
            );
          })}
          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => xScale(Number(v)) ?? null,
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.city}</div>
            <div>Min: {data.min}&deg;C</div>
            <div>Max: {data.max}&deg;C</div>
            <div style={{ color: tokens.colors.series.blue, fontWeight: 500 }}>
              Avg: {data.avg}&deg;C
            </div>
            <div style={{ color: tokens.colors.textMuted }}>
              Range: {data.range}&deg;C
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
