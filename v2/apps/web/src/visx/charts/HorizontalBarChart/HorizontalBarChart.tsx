import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getLabel, getValue, getLabelHeader, getValueHeader, resolveData } from './HorizontalBarChart.data';
import { createHorizontalBarStyles } from './HorizontalBarChart.styles';
import { createHorizontalBarChartMotion, horizontalBarVariants as __horizontalBarVariants_default } from './HorizontalBarChart.motion';
import { createValueFormatter } from '@core/utils/formatters';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function HorizontalBarChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createHorizontalBarStyles,
    createMotion: createHorizontalBarChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const horizontalBarVariants = (motionResult?.horizontalBarVariants ?? __horizontalBarVariants_default) as typeof __horizontalBarVariants_default;
  const { horizontalBarData: __data, yDomain, xDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, bar } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ label: string; value: number }>();
  const formatValue = React.useMemo(
    () => createValueFormatter(Math.max(...__data.map(getValue))),
    [__data],
  );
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
        tickFormatX={formatValue as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
          {__data.map((d, i) => {
            const y = yScale(getLabel(d)) ?? 0;
            const bw = xScale(getValue(d)) ?? 0;
            const isHovered = hoveredIndex === i;
            const fill = isHovered ? bar.secondary : bar.primary;

            return (
              <g key={`hbar-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={0}
                  y={y}
                  width={bw}
                  height={barHeight}
                  rx={bar.borderRadius}
                  fill={fill}
                  opacity={isHovered ? 1 : 0.9}
                  variants={horizontalBarVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, { label: getLabel(d), value: getValue(d) })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
                {/* Value label at end of bar */}
                <text
                  x={bw + 6}
                  y={y + barHeight / 2}
                  textAnchor="start"
                  fill={tokens.colors.textSecondary}
                  fontSize={11}
                  fontFamily={tokens.fonts.ui}
                  fontWeight={500}
                  dominantBaseline="middle"
                  pointerEvents="none"
                >
                  {formatValue(getValue(d))}
                </text>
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
            <div>{getValueHeader()}: {formatValue(data.value)}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
