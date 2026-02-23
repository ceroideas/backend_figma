import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getKpi, getActual, getTarget, getRanges, resolveData } from './BulletChart.data';
import { createBulletStyles } from './BulletChart.styles';
import { createBulletChartMotion, bulletVariants as __bulletVariants_default } from './BulletChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function BulletChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createBulletStyles,
    createMotion: createBulletChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const bulletVariants = (motionResult?.bulletVariants ?? __bulletVariants_default) as typeof __bulletVariants_default;
  const { bulletData: __data, yDomain, xDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, ranges, actual, target } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ kpi: string; actual: number; target: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({
    domain: xDomain,
    range: [0, innerWidth],
    nice: true,
  });

  const yScale = scaleBand({
    domain: yDomain,
    range: [0, innerHeight],
    padding: 0.3,
  });

  const barHeight = yScale.bandwidth();

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width} height={height} margin={margin}
        xScale={xScale} yScale={yScale}
        axis={axis} grid={grid}
        useSmartAxis
        showGridColumns
        numTicksX={5}
        baseline={false}
        onLabelTooltip={onLabelTooltip}
      >
          {__data.map((d, i) => {
            const y = yScale(getKpi(d)) ?? 0;
            const kpiRanges = getRanges(d);
            const actualValue = getActual(d);
            const targetValue = getTarget(d);
            const isHovered = hoveredIndex === i;

            // Range backgrounds (poor, satisfactory, good)
            const poorWidth = xScale(kpiRanges[0]) ?? 0;
            const satisfactoryWidth = xScale(kpiRanges[1]) ?? 0;
            const goodWidth = xScale(kpiRanges[2]) ?? 0;

            // Actual bar
            const actualWidth = xScale(actualValue) ?? 0;

            // Target marker position
            const targetX = xScale(targetValue) ?? 0;

            return (
              <g key={`bullet-${uid}-${i}`}>
                {/* Range backgrounds (3 nested rects) */}
                <rect
                  x={0}
                  y={y}
                  width={goodWidth}
                  height={barHeight}
                  fill={ranges.backgrounds[0]}
                  rx={0}
                />
                <rect
                  x={0}
                  y={y}
                  width={satisfactoryWidth}
                  height={barHeight}
                  fill={ranges.backgrounds[1]}
                  rx={0}
                />
                <rect
                  x={0}
                  y={y}
                  width={poorWidth}
                  height={barHeight}
                  fill={ranges.backgrounds[2]}
                  rx={0}
                />

                {/* Actual value bar (animated) */}
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={0}
                  y={y + barHeight * 0.2}
                  width={actualWidth}
                  height={barHeight * 0.6}
                  rx={actual.borderRadius}
                  fill={actual.fill}
                  opacity={isHovered ? 1 : 0.9}
                  variants={bulletVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, { kpi: getKpi(d), actual: actualValue, target: targetValue })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />

                {/* Target marker (vertical line) */}
                <line
                  x1={targetX}
                  y1={y}
                  x2={targetX}
                  y2={y + barHeight}
                  stroke={target.stroke}
                  strokeWidth={target.strokeWidth}
                  pointerEvents="none"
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
                  return bandY != null ? bandY + barHeight / 2 : null;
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
          {/* Y-axis baseline (left edge) */}
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={innerHeight}
            stroke={axis.baselineStroke}
            strokeWidth={axis.baselineWidth}
          />
      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.kpi}</div>
            <div>Actual: {data.actual}</div>
            <div>Target: {data.target}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
