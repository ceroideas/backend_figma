import React from 'react';
import { useChartSetup, useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, RadialFrame } from '@core/components';
import { getSkill, getScore, resolveData } from './RadialBarChart.data';
import { createRadialBarStyles } from './RadialBarChart.styles';
import { createRadialBarChartMotion, arcVariants as __arcVariants_default, labelVariants as __labelVariants_default } from './RadialBarChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

const GUIDELINE_PERCENTAGES = [0.25, 0.5, 0.75, 1];
const MAX_SCORE = 100;

interface TooltipData {
  skill: string;
  score: number;
  color: string;
}

function polarToCartesian(
  centerX: number,
  centerY: number,
  radius: number,
  angleInRadians: number,
): { x: number; y: number } {
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  };
}

function describeArc(
  centerX: number,
  centerY: number,
  innerRadius: number,
  outerRadius: number,
  startAngle: number,
  endAngle: number,
): string {
  const innerStart = polarToCartesian(centerX, centerY, innerRadius, startAngle);
  const innerEnd = polarToCartesian(centerX, centerY, innerRadius, endAngle);
  const outerStart = polarToCartesian(centerX, centerY, outerRadius, startAngle);
  const outerEnd = polarToCartesian(centerX, centerY, outerRadius, endAngle);

  const largeArcFlag = endAngle - startAngle <= Math.PI ? '0' : '1';

  return [
    'M', outerStart.x, outerStart.y,
    'A', outerRadius, outerRadius, 0, largeArcFlag, 1, outerEnd.x, outerEnd.y,
    'L', innerEnd.x, innerEnd.y,
    'A', innerRadius, innerRadius, 0, largeArcFlag, 0, innerStart.x, innerStart.y,
    'Z',
  ].join(' ');
}

export function RadialBarChart({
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
    createStyles: createRadialBarStyles,
    createMotion: createRadialBarChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const arcVariants = (motionResult?.arcVariants ?? __arcVariants_default) as typeof __arcVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const { radialBarData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { innerRadius, arc, guideline, label, centerLabel } = mergedStyles;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData>();

  const padding = 60;

  const numSkills = __data.length;
  const anglePerSkill = (2 * Math.PI) / numSkills;

  return (
    <div style={{ position: 'relative' }}>
      <RadialFrame width={width} height={height} padding={padding}>
        {(ctx) => {
          const maxRadius = ctx.radius;

          if (maxRadius <= innerRadius) return null;

          return (
            <>
              {/* Concentric guideline circles */}
              {GUIDELINE_PERCENTAGES.map((percent) => {
                const radius = innerRadius + (maxRadius - innerRadius) * percent;
                return (
                  <circle
                    key={`guideline-${percent}`}
                    cx={0}
                    cy={0}
                    r={radius}
                    fill="none"
                    stroke={guideline.stroke}
                    strokeOpacity={guideline.strokeOpacity}
                    strokeWidth={guideline.strokeWidth}
                  />
                );
              })}

              {/* Radial sector lines */}
              {__data.map((_, i) => {
                const angle = i * anglePerSkill - Math.PI / 2;
                const endPoint = polarToCartesian(0, 0, maxRadius, angle);
                return (
                  <line
                    key={`sector-line-${i}`}
                    x1={0}
                    y1={0}
                    x2={endPoint.x}
                    y2={endPoint.y}
                    stroke={guideline.stroke}
                    strokeOpacity={guideline.strokeOpacity}
                    strokeWidth={guideline.strokeWidth}
                  />
                );
              })}

              {/* Background arcs (full radius) */}
              {__data.map((d, i) => {
                const startAngle = i * anglePerSkill - Math.PI / 2;
                const endAngle = startAngle + anglePerSkill;
                const arcPath = describeArc(
                  0,
                  0,
                  innerRadius,
                  maxRadius,
                  startAngle,
                  endAngle,
                );

                return (
                  <path
                    key={`bg-arc-${i}`}
                    d={arcPath}
                    fill={arc.backgroundFill}
                    fillOpacity={arc.backgroundOpacity}
                    stroke="none"
                  />
                );
              })}

              {/* Data arcs (scaled by score) */}
              {__data.map((d, i) => {
                const skill = getSkill(d);
                const score = getScore(d);
                const color = arc.colors[i % arc.colors.length];
                const startAngle = i * anglePerSkill - Math.PI / 2;
                const endAngle = startAngle + anglePerSkill;
                const scoreRadius = innerRadius + (maxRadius - innerRadius) * (score / MAX_SCORE);

                const arcPath = describeArc(
                  0,
                  0,
                  innerRadius,
                  scoreRadius,
                  startAngle,
                  endAngle,
                );

                const isHighlighted = hoveredIndex === i;

                return (
                  <AnimatedElement
                    key={`arc-${uid}-${i}`}
                    animate={animate}
                    element="g"
                    variants={arcVariants}
                    custom={i}
                    style={{ transformOrigin: '0px 0px' }}
                  >
                    <path
                      d={arcPath}
                      fill={color}
                      fillOpacity={isHighlighted ? 0.9 : 0.8}
                      stroke={isHighlighted ? tokens.colors.surface : 'none'}
                      strokeWidth={isHighlighted ? 2 : 0}
                      style={{
                        cursor: 'pointer',
                        transition: 'fill-opacity 0.2s ease, stroke-width 0.2s ease',
                        transformOrigin: '0px 0px',
                      }}
                      onMouseMove={(e) =>
                        handleMouseMove(e, i, { skill, score, color })
                      }
                      onMouseLeave={handleMouseLeave}
                    />
                  </AnimatedElement>
                );
              })}

              {/* Skill labels at outer edge */}
              {__data.map((d, i) => {
                const skill = getSkill(d);
                const midAngle = (i * anglePerSkill - Math.PI / 2) + anglePerSkill / 2;
                const labelRadius = maxRadius + 16;
                const labelPos = polarToCartesian(0, 0, labelRadius, midAngle);

                let textAnchor: 'start' | 'middle' | 'end' = 'middle';
                const cosAngle = Math.cos(midAngle);
                if (cosAngle > 0.1) textAnchor = 'start';
                else if (cosAngle < -0.1) textAnchor = 'end';

                let dy = '0.35em';
                const sinAngle = Math.sin(midAngle);
                if (sinAngle < -0.5) dy = '0em';
                else if (sinAngle > 0.5) dy = '0.7em';

                const isHighlighted = hoveredIndex === i;

                return (
                  <AnimatedElement
                    key={`label-${uid}-${i}`}
                    animate={animate}
                    element="g"
                    variants={labelVariants}
                    custom={i}
                  >
                    <text
                      x={labelPos.x}
                      y={labelPos.y}
                      textAnchor={textAnchor}
                      dy={dy}
                      fill={isHighlighted ? tokens.colors.textPrimary : label.fill}
                      fontSize={label.fontSize}
                      fontFamily={label.fontFamily}
                      fontWeight={isHighlighted ? 700 : label.fontWeight}
                      style={{ pointerEvents: 'none' }}
                    >
                      {skill}
                    </text>
                  </AnimatedElement>
                );
              })}

              {/* Center label */}
              <text
                x={0}
                y={0}
                textAnchor="middle"
                dominantBaseline="central"
                fill={centerLabel.fill}
                fontSize={centerLabel.fontSize}
                fontFamily={centerLabel.fontFamily}
                fontWeight={centerLabel.fontWeight}
                style={{ pointerEvents: 'none' }}
              >
                Skills
              </text>

              {/* Annotations */}
              {annotations && annotations.length > 0 && (() => {
                const resolver: CoordinateResolver = {
                  coordSystem: 'polar',
                  innerWidth: maxRadius * 2,
                  innerHeight: maxRadius * 2,
                  resolveX: (v) => {
                    const idx = typeof v === 'number' ? v : __data.findIndex(d => getSkill(d) === v);
                    if (idx < 0) return null;
                    const midAngle = (idx * anglePerSkill - Math.PI / 2) + anglePerSkill / 2;
                    const score = getScore(__data[idx]);
                    const r = innerRadius + (maxRadius - innerRadius) * (score / MAX_SCORE);
                    return ctx.centerX + r * Math.cos(midAngle);
                  },
                  resolveY: (v) => {
                    const idx = typeof v === 'number' ? v : __data.findIndex(d => getSkill(d) === v);
                    if (idx < 0) return null;
                    const midAngle = (idx * anglePerSkill - Math.PI / 2) + anglePerSkill / 2;
                    const score = getScore(__data[idx]);
                    const r = innerRadius + (maxRadius - innerRadius) * (score / MAX_SCORE);
                    return ctx.centerY + r * Math.sin(midAngle);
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
            </>
          );
        }}
      </RadialFrame>

      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.skill}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: data.color,
                  display: 'inline-block',
                  flexShrink: 0,
                }}
              />
              <span>Score: <strong>{data.score}</strong></span>
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
