import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getItem, getVal, resolveData } from './ClevelandDotPlot.data';
import { createClevelandStyles } from './ClevelandDotPlot.styles';
import { createClevelandDotPlotMotion, lineVariants as __lineVariants_default, dotVariants as __dotVariants_default } from './ClevelandDotPlot.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function ClevelandDotPlot({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createClevelandStyles,
    createMotion: createClevelandDotPlotMotion,
    styleOverrides,
    motionOverrides,
  });
  const lineVariants = (motionResult?.lineVariants ?? __lineVariants_default) as typeof __lineVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const { clevelandData: __data, yDomain, xDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, line, dot } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ item: string; value: number }>();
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

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width} height={height} margin={margin}
        xScale={xScale} yScale={yScale}
        axis={axis} grid={grid}
        useSmartAxis
        showGridColumns
        numTicksX={5}
        onLabelTooltip={onLabelTooltip}
      >
          {__data.map((d, i) => {
            const y = (yScale(getItem(d)) ?? 0) + bandHeight / 2;
            const x = xScale(getVal(d)) ?? 0;
            const isHovered = hoveredIndex === i;

            return (
              <g key={`row-${uid}-${i}`}>
                {/* Baseline line from 0 to value */}
                <AnimatedElement
                  animate={animate}
                  element="line"
                  x1={0}
                  y1={y}
                  x2={x}
                  y2={y}
                  stroke={line.stroke}
                  strokeWidth={line.strokeWidth}
                  variants={lineVariants}
                  custom={i}
                />

                {/* Endpoint dot */}
                <AnimatedElement
                  animate={animate}
                  element="circle"
                  cx={x}
                  cy={y}
                  r={isHovered ? dot.radius + 2 : dot.radius}
                  fill={dot.fill}
                  stroke={dot.stroke}
                  strokeWidth={dot.strokeWidth}
                  variants={dotVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, i, { item: getItem(d), value: getVal(d) })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />

                {/* Value label */}
                <text
                  x={x + dot.radius + 6}
                  y={y}
                  textAnchor="start"
                  dy="0.35em"
                  fontSize={11}
                  fontFamily="'Inter', sans-serif"
                  fill={tokens.colors.textSecondary}
                  fontWeight={500}
                >
                  {getVal(d)}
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
                if (typeof v === 'number') return xScale(v) ?? null;
                return null;
              },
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.item}</div>
            <div>Value: {data.value}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
