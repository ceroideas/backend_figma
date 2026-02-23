import React from 'react';
import { scaleLinear, scaleSqrt } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import {
  getName,
  getImpact,
  getEffort,
  getBudget,
  getQuadrant,
  resolveData,
} from './ImpactEffortChart.data';
import type { ImpactEffortDatum } from './ImpactEffortChart.data';
import { createImpactEffortStyles } from './ImpactEffortChart.styles';
import { createImpactEffortChartMotion, quadrantVariants as __quadrantVariants_default, bubbleVariants as __bubbleVariants_default, labelVariants as __labelVariants_default } from './ImpactEffortChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface IETooltipData {
  name: string;
  impact: number;
  effort: number;
  budget: number;
  quadrant: string;
}

export function ImpactEffortChart({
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
    createStyles: createImpactEffortStyles,
    createMotion: createImpactEffortChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const quadrantVariants = (motionResult?.quadrantVariants ?? __quadrantVariants_default) as typeof __quadrantVariants_default;
  const bubbleVariants = (motionResult?.bubbleVariants ?? __bubbleVariants_default) as typeof __bubbleVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const { impactEffortData: __data, budgetDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const {
    margin,
    axis,
    quadrantFills,
    quadrantOpacity,
    quadrantLabels,
    midpointLine,
    bubble,
    bubbleColor,
    nameLabel,
    axisLabel,
  } = mergedStyles;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<IETooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear<number>({
    domain: [0, 10],
    range: [0, innerWidth],
  });

  const yScale = scaleLinear<number>({
    domain: [0, 10],
    range: [innerHeight, 0],
  });

  const sizeScale = scaleSqrt<number>({
    domain: budgetDomain,
    range: [bubble.minRadius, bubble.maxRadius],
  });

  const midX = xScale(5) ?? 0;
  const midY = yScale(5) ?? 0;

  // Quadrant definitions
  const quadrants: {
    key: string;
    fill: string;
    x: number;
    y: number;
    w: number;
    h: number;
    label: string;
    labelX: number;
    labelY: number;
  }[] = [
    {
      key: 'quickWins',
      fill: quadrantFills.quickWins,
      x: 0,
      y: 0,
      w: midX,
      h: midY,
      label: 'Quick Wins',
      labelX: midX / 2,
      labelY: midY / 2,
    },
    {
      key: 'majorProjects',
      fill: quadrantFills.majorProjects,
      x: midX,
      y: 0,
      w: innerWidth - midX,
      h: midY,
      label: 'Major Projects',
      labelX: midX + (innerWidth - midX) / 2,
      labelY: midY / 2,
    },
    {
      key: 'fillIns',
      fill: quadrantFills.fillIns,
      x: 0,
      y: midY,
      w: midX,
      h: innerHeight - midY,
      label: 'Fill-Ins',
      labelX: midX / 2,
      labelY: midY + (innerHeight - midY) / 2,
    },
    {
      key: 'avoid',
      fill: quadrantFills.avoid,
      x: midX,
      y: midY,
      w: innerWidth - midX,
      h: innerHeight - midY,
      label: 'Avoid',
      labelX: midX + (innerWidth - midX) / 2,
      labelY: midY + (innerHeight - midY) / 2,
    },
  ];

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
          {/* Quadrant backgrounds */}
          {quadrants.map((q, i) => (
            <g key={`quad-${uid}-${q.key}`}>
              <AnimatedElement
                animate={animate}
                element="rect"
                x={q.x}
                y={q.y}
                width={q.w}
                height={q.h}
                fill={q.fill}
                fillOpacity={quadrantOpacity}
                variants={quadrantVariants}
                custom={i}
              />
              <text
                x={q.labelX}
                y={q.labelY}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={quadrantLabels.fontSize}
                fontFamily={quadrantLabels.fontFamily}
                fill={quadrantLabels.fill}
                fontWeight={quadrantLabels.fontWeight}
                style={{ pointerEvents: 'none' }}
              >
                {q.label}
              </text>
            </g>
          ))}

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

          {/* Bubbles */}
          {__data.map((d, i) => {
            const cx = xScale(getEffort(d)) ?? 0;
            const cy = yScale(getImpact(d)) ?? 0;
            const r = sizeScale(getBudget(d));
            const isHovered = hoveredIndex === i;

            return (
              <g key={`bubble-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="circle"
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={bubbleColor}
                  stroke={bubble.stroke}
                  strokeWidth={isHovered ? bubble.strokeWidth + 1 : bubble.strokeWidth}
                  opacity={bubble.opacity}
                  variants={bubbleVariants}
                  custom={i}
                  style={{ cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, i, {
                      name: getName(d),
                      impact: getImpact(d),
                      effort: getEffort(d),
                      budget: getBudget(d),
                      quadrant: getQuadrant(getImpact(d), getEffort(d)),
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                />
                {/* Name label */}
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={cx}
                  y={cy + r + 10}
                  textAnchor="middle"
                  fontSize={nameLabel.fontSize}
                  fontFamily={nameLabel.fontFamily}
                  fill={nameLabel.fill}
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
              resolveY: (v) => {
                if (typeof v === 'number') return yScale(v) ?? null;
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

          {/* Axis titles */}
          <text
            x={innerWidth / 2}
            y={innerHeight + 40}
            textAnchor="middle"
            fontSize={axisLabel.fontSize}
            fontFamily={axisLabel.fontFamily}
            fill={axisLabel.fill}
            fontWeight={axisLabel.fontWeight}
          >
            {'Effort \u2192'}
          </text>
          <text
            x={-innerHeight / 2}
            y={-38}
            textAnchor="middle"
            fontSize={axisLabel.fontSize}
            fontFamily={axisLabel.fontFamily}
            fill={axisLabel.fill}
            fontWeight={axisLabel.fontWeight}
            transform="rotate(-90)"
          >
            {'Impact \u2192'}
          </text>
      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 2 }}>{data.name}</div>
            <div><strong>Impact:</strong> {data.impact}/10</div>
            <div><strong>Effort:</strong> {data.effort}/10</div>
            <div><strong>Budget:</strong> ${data.budget}K</div>
            <div style={{ marginTop: 4, color: tokens.colors.textMuted, fontSize: 11 }}>{data.quadrant}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
