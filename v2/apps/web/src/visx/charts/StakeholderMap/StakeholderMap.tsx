import React from 'react';
import { scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getName, getPower, getInterest, getQuadrant, resolveData } from './StakeholderMap.data';
import type { StakeholderDatum, Quadrant } from './StakeholderMap.data';
import { createStakeholderMapStyles } from './StakeholderMap.styles';
import { createStakeholderMapMotion, dotVariants as __dotVariants_default, labelVariants as __labelVariants_default } from './StakeholderMap.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface StakeholderTooltipData {
  name: string;
  power: number;
  interest: number;
  quadrant: Quadrant;
}

export function StakeholderMap({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createStakeholderMapStyles,
    createMotion: createStakeholderMapMotion,
    styleOverrides,
    motionOverrides,
  });

  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const { stakeholderData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const {
    margin,
    axis,
    quadrantFills,
    quadrantLabels,
    midpointLine,
    dot,
    label,
    axisLabel,
  } = mergedStyles;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<StakeholderTooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({
    domain: [0, 10],
    range: [0, innerWidth],
  });

  const yScale = scaleLinear({
    domain: [0, 10],
    range: [innerHeight, 0],
  });

  const midX = xScale(5) ?? 0;
  const midY = yScale(5) ?? 0;

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width}
        height={height}
        margin={margin}
        xScale={xScale}
        yScale={yScale}
        axis={axis}
        grid={{ stroke: 'transparent', strokeOpacity: 0, strokeDasharray: '' }}
        useSmartAxis
        numTicksX={10}
        numTicksY={10}
        onLabelTooltip={onLabelTooltip}
      >
          {/* Quadrant background rects */}
          {/* Bottom-left: Monitor (low power, low interest) */}
          <rect
            x={0}
            y={midY}
            width={midX}
            height={innerHeight - midY}
            fill={quadrantFills.monitor}
          />
          {/* Bottom-right: Keep Informed (low power, high interest) */}
          <rect
            x={midX}
            y={midY}
            width={innerWidth - midX}
            height={innerHeight - midY}
            fill={quadrantFills.keepInformed}
          />
          {/* Top-left: Keep Satisfied (high power, low interest) */}
          <rect
            x={0}
            y={0}
            width={midX}
            height={midY}
            fill={quadrantFills.keepSatisfied}
          />
          {/* Top-right: Manage Closely (high power, high interest) */}
          <rect
            x={midX}
            y={0}
            width={innerWidth - midX}
            height={midY}
            fill={quadrantFills.manageClosely}
          />

          {/* Dashed midpoint lines */}
          <line
            x1={midX}
            y1={0}
            x2={midX}
            y2={innerHeight}
            stroke={midpointLine.stroke}
            strokeWidth={midpointLine.strokeWidth}
            strokeDasharray={midpointLine.strokeDasharray}
            opacity={midpointLine.opacity}
          />
          <line
            x1={0}
            y1={midY}
            x2={innerWidth}
            y2={midY}
            stroke={midpointLine.stroke}
            strokeWidth={midpointLine.strokeWidth}
            strokeDasharray={midpointLine.strokeDasharray}
            opacity={midpointLine.opacity}
          />

          {/* Quadrant labels */}
          <text
            x={midX / 2}
            y={midY + (innerHeight - midY) / 2}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={quadrantLabels.fontSize}
            fontFamily={quadrantLabels.fontFamily}
            fill={quadrantLabels.fill}
            fontWeight={quadrantLabels.fontWeight}
          >
            Monitor
          </text>
          <text
            x={midX + (innerWidth - midX) / 2}
            y={midY + (innerHeight - midY) / 2}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={quadrantLabels.fontSize}
            fontFamily={quadrantLabels.fontFamily}
            fill={quadrantLabels.fill}
            fontWeight={quadrantLabels.fontWeight}
          >
            Keep Informed
          </text>
          <text
            x={midX / 2}
            y={midY / 2}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={quadrantLabels.fontSize}
            fontFamily={quadrantLabels.fontFamily}
            fill={quadrantLabels.fill}
            fontWeight={quadrantLabels.fontWeight}
          >
            Keep Satisfied
          </text>
          <text
            x={midX + (innerWidth - midX) / 2}
            y={midY / 2}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={quadrantLabels.fontSize}
            fontFamily={quadrantLabels.fontFamily}
            fill={quadrantLabels.fill}
            fontWeight={quadrantLabels.fontWeight}
          >
            Manage Closely
          </text>

          {/* Stakeholder dots */}
          {__data.map((d, i) => {
            const cx = xScale(getInterest(d)) ?? 0;
            const cy = yScale(getPower(d)) ?? 0;
            const isHovered = hoveredIndex === i;

            return (
              <g key={`stakeholder-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="circle"
                  cx={cx}
                  cy={cy}
                  r={dot.radius}
                  fill={dot.color}
                  stroke={isHovered ? tokens.colors.surface : dot.stroke}
                  strokeWidth={isHovered ? 2.5 : dot.strokeWidth}
                  variants={dotVariants}
                  custom={i}
                  style={{
                    cursor: 'pointer',
                    filter: isHovered ? tokens.shadows.dropShadow : 'none',
                  }}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, i, {
                      name: getName(d),
                      power: getPower(d),
                      interest: getInterest(d),
                      quadrant: getQuadrant(d),
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Label next to dot */}
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={cx + dot.radius + 4}
                  y={cy}
                  dominantBaseline="middle"
                  fontSize={label.fontSize}
                  fontFamily={label.fontFamily}
                  fill={label.fill}
                  variants={labelVariants}
                  custom={i}
                  style={{ pointerEvents: 'none' }}
                >
                  {getName(d)}
                </AnimatedElement>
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

          {/* Axis labels */}
          <text
            x={innerWidth / 2}
            y={innerHeight + 38}
            textAnchor="middle"
            fontSize={axisLabel.fontSize}
            fontFamily={axisLabel.fontFamily}
            fill={axisLabel.fill}
            fontWeight={axisLabel.fontWeight}
          >
            {'Interest \u2192'}
          </text>
          <text
            x={-innerHeight / 2}
            y={-36}
            textAnchor="middle"
            fontSize={axisLabel.fontSize}
            fontFamily={axisLabel.fontFamily}
            fill={axisLabel.fill}
            fontWeight={axisLabel.fontWeight}
            transform="rotate(-90)"
          >
            {'Power \u2192'}
          </text>
      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.name}</div>
            <div><strong>Power:</strong> {data.power}</div>
            <div><strong>Interest:</strong> {data.interest}</div>
            <div><strong>Quadrant:</strong> {data.quadrant}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
