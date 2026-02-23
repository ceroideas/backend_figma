import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getFeature, getSatisfaction, resolveData } from './LollipopChart.data';
import { createLollipopStyles } from './LollipopChart.styles';
import { createLollipopChartMotion, stemVariants as __stemVariants_default, dotVariants as __dotVariants_default } from './LollipopChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function LollipopChart({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createLollipopStyles,
    createMotion: createLollipopChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const stemVariants = (motionResult?.stemVariants ?? __stemVariants_default) as typeof __stemVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const { lollipopData: __data, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, lollipop } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ feature: string; satisfaction: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({
    domain: [0, 100],
    range: [0, innerWidth],
    nice: true,
  });

  const yScale = scaleBand({
    domain: yDomain,
    range: [0, innerHeight],
    padding: 0.3,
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
        baseline={false}
        onLabelTooltip={onLabelTooltip}
      >
          {__data.map((d, i) => {
            const feature = getFeature(d);
            const satisfaction = getSatisfaction(d);
            const y = (yScale(feature) ?? 0) + bandHeight / 2;
            const x = xScale(satisfaction) ?? 0;
            const isHovered = hoveredIndex === i;

            return (
              <g key={`lollipop-${uid}-${i}`}>
                {/* Stem */}
                <AnimatedElement
                  animate={animate}
                  element="line"
                  x1={0}
                  y1={y}
                  x2={x}
                  y2={y}
                  stroke={lollipop.stemColor}
                  strokeWidth={lollipop.stemWidth}
                  opacity={isHovered ? 1 : 0.8}
                  variants={stemVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGLineElement>) =>
                    handleMouseMove(e, i, { feature, satisfaction })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
                {/* Dot */}
                <AnimatedElement
                  animate={animate}
                  element="circle"
                  cx={x}
                  cy={y}
                  r={lollipop.dotRadius}
                  fill={lollipop.dotColor}
                  opacity={isHovered ? 1 : 0.95}
                  variants={dotVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, i, { feature, satisfaction })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
                {/* Value label */}
                <text
                  x={x + 12}
                  y={y}
                  textAnchor="start"
                  fill={tokens.colors.textSecondary}
                  fontSize={11}
                  fontFamily="'Inter', sans-serif"
                  fontWeight={500}
                  dy="0.32em"
                  pointerEvents="none"
                >
                  {satisfaction}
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
          {/* Y-axis baseline (left side) */}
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.feature}</div>
            <div>Score: {data.satisfaction}/100</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
