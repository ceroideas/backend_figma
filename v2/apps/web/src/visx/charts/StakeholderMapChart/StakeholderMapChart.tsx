import React from 'react';
import { scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { SmartAxisBottom, SmartAxisLeft, useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import {
  getName,
  getPower,
  getInterest,
  getInfluence,
  getQuadrant,
  getBubbleRadius,
  resolveData,
} from './StakeholderMapChart.data';
import type { QuadrantName } from './StakeholderMapChart.data';
import { createStakeholderMapChartStyles } from './StakeholderMapChart.styles';
import { createStakeholderMapChartMotion, bubbleVariants as __bubbleVariants_default, labelVariants as __labelVariants_default } from './StakeholderMapChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface TooltipData {
  name: string;
  power: number;
  interest: number;
  influence: number;
  quadrant: QuadrantName;
}

export function StakeholderMapChart({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides,
  motionOverrides,
  externalData,
}: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createStakeholderMapChartStyles,
    createMotion: createStakeholderMapChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const bubbleVariants = (motionResult?.bubbleVariants ?? __bubbleVariants_default) as typeof __bubbleVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;
  const { stakeholderMapData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const {
    margin,
    axis,
    quadrantFills,
    quadrantLabels,
    midpointLine,
    bubble,
    label,
    axisLabel,
  } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData>();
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
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {/* Quadrant backgrounds */}
          {/* Bottom-left: Monitor */}
          <rect
            x={0} y={midY}
            width={midX} height={innerHeight - midY}
            fill={quadrantFills.monitor}
          />
          {/* Bottom-right: Keep Informed */}
          <rect
            x={midX} y={midY}
            width={innerWidth - midX} height={innerHeight - midY}
            fill={quadrantFills.keepInformed}
          />
          {/* Top-left: Keep Satisfied */}
          <rect
            x={0} y={0}
            width={midX} height={midY}
            fill={quadrantFills.keepSatisfied}
          />
          {/* Top-right: Manage Closely */}
          <rect
            x={midX} y={0}
            width={innerWidth - midX} height={midY}
            fill={quadrantFills.manageClosely}
          />

          {/* Dashed midpoint lines */}
          <line
            x1={midX} y1={0} x2={midX} y2={innerHeight}
            stroke={midpointLine.stroke}
            strokeWidth={midpointLine.strokeWidth}
            strokeDasharray={midpointLine.strokeDasharray}
            opacity={midpointLine.opacity}
          />
          <line
            x1={0} y1={midY} x2={innerWidth} y2={midY}
            stroke={midpointLine.stroke}
            strokeWidth={midpointLine.strokeWidth}
            strokeDasharray={midpointLine.strokeDasharray}
            opacity={midpointLine.opacity}
          />

          {/* Quadrant labels */}
          <text
            x={midX / 2} y={midY + (innerHeight - midY) / 2}
            textAnchor="middle" dominantBaseline="middle"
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
            textAnchor="middle" dominantBaseline="middle"
            fontSize={quadrantLabels.fontSize}
            fontFamily={quadrantLabels.fontFamily}
            fill={quadrantLabels.fill}
            fontWeight={quadrantLabels.fontWeight}
          >
            Keep Informed
          </text>
          <text
            x={midX / 2} y={midY / 2}
            textAnchor="middle" dominantBaseline="middle"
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
            textAnchor="middle" dominantBaseline="middle"
            fontSize={quadrantLabels.fontSize}
            fontFamily={quadrantLabels.fontFamily}
            fill={quadrantLabels.fill}
            fontWeight={quadrantLabels.fontWeight}
          >
            Manage Closely
          </text>

          {/* Stakeholder bubbles */}
          {__data.map((d, i) => {
            const cx = xScale(getInterest(d)) ?? 0;
            const cy = yScale(getPower(d)) ?? 0;
            const r = getBubbleRadius(d);
            const isHovered = hoveredIndex === i;

            return (
              <g key={`stakeholder-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="circle"
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={bubble.color}
                  stroke={isHovered ? tokens.colors.surface : bubble.stroke}
                  strokeWidth={isHovered ? bubble.hoverStrokeWidth : bubble.strokeWidth}
                  opacity={bubble.opacity}
                  variants={bubbleVariants}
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
                      influence: getInfluence(d),
                      quadrant: getQuadrant(d),
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Label */}
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={cx + r + 4}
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

          {/* Axes */}
          <line
            x1={0} y1={innerHeight} x2={innerWidth} y2={innerHeight}
            stroke={axis.baselineStroke}
            strokeWidth={axis.baselineWidth}
          />

          <SmartAxisBottom
            top={innerHeight}
            scale={xScale}
            numTicks={10}
            innerWidth={innerWidth}
            innerHeight={innerHeight}
            stroke="transparent"
            tickStroke="transparent"
            tickLength={0}
            hideAxisLine
            hideTicks
            tickLabelProps={{
              fill: axis.tickLabelColor,
              fontSize: axis.tickLabelFontSize,
              fontFamily: axis.tickLabelFontFamily,
              textAnchor: 'middle' as const,
              dy: '0.75em',
            }}
            onLabelTooltip={onLabelTooltip}
          />
          <SmartAxisLeft
            scale={yScale}
            numTicks={10}
            marginLeft={margin.left}
            stroke={axis.stroke}
            tickStroke={axis.tickStroke}
            tickLength={axis.tickLength}
            hideAxisLine
            hideTicks
            tickLabelProps={{
              fill: axis.tickLabelColor,
              fontSize: axis.tickLabelFontSize,
              fontFamily: axis.tickLabelFontFamily,
              textAnchor: 'end' as const,
              dx: '-0.5em',
              dy: '0.25em',
            }}
          />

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
        </Group>
      </svg>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 2 }}>{data.name}</div>
            <div><strong>Power:</strong> {data.power}</div>
            <div><strong>Interest:</strong> {data.interest}</div>
            <div><strong>Influence:</strong> {data.influence}</div>
            <div><strong>Quadrant:</strong> {data.quadrant}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
