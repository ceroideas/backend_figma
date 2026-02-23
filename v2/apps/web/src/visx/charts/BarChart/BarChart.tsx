import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, CartesianFrame, AnimatedElement } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { createValueFormatter } from '@core/utils';
import { getName, getValue, resolveData } from './BarChart.data';
import { createBarStyles } from './BarChart.styles';
import { createBarChartMotion, barVariants as __barVariants_default } from './BarChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function BarChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createBarStyles,
    createMotion: createBarChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const { barData: __data, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const formatBarValue = React.useMemo(
    () => createValueFormatter(yDomain[1], { prefix: '$' }),
    [yDomain],
  );
  const { margin, axis, grid, bar } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ name: string; value: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand({
    domain: xDomain,
    range: [0, innerWidth],
    padding: 0.3,
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const barWidth = xScale.bandwidth();

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width}
        height={height}
        margin={margin}
        xScale={xScale}
        yScale={yScale}
        axis={axis}
        grid={grid}
        useSmartAxis
        onLabelTooltip={onLabelTooltip}
      >
          {__data.map((d, i) => {
            const x = xScale(getName(d)) ?? 0;
            const barHeight = innerHeight - (yScale(getValue(d)) ?? 0);
            const y = innerHeight - barHeight;
            const isHovered = hoveredIndex === i;
            const fill = isHovered ? bar.secondary : bar.primary;

            return (
              <g key={`bar-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx={bar.borderRadius}
                  fill={fill}
                  opacity={isHovered ? 1 : 0.9}
                  variants={barVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, { name: getName(d), value: getValue(d) })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
                {/* Value label above bar */}
                <text
                  x={x + barWidth / 2}
                  y={y - 6}
                  textAnchor="middle"
                  fill={tokens.colors.textSecondary}
                  fontSize={11}
                  fontFamily={tokens.fonts.ui}
                  fontWeight={500}
                  pointerEvents="none"
                >
                  {formatBarValue(getValue(d))}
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
              resolveX: (v) => {
                if (typeof v === 'string') {
                  const bandX = xScale(v);
                  return bandX != null ? bandX + barWidth / 2 : null;
                }
                return null;
              },
              resolveY: (v) => yScale(v) ?? null,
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.name}</div>
            <div>Value: {formatBarValue(data.value)}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
