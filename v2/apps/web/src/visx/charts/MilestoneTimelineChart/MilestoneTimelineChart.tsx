import React from 'react';
import { scaleTime } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { SmartAxisBottom, useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { resolveData } from './MilestoneTimelineChart.data';
import type { Milestone } from './MilestoneTimelineChart.data';
import { createMilestoneTimelineStyles } from './MilestoneTimelineChart.styles';
import { createMilestoneTimelineChartMotion, phaseVariants as __phaseVariants_default, diamondVariants as __diamondVariants_default, labelVariants as __labelVariants_default, todayVariants as __todayVariants_default } from './MilestoneTimelineChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function MilestoneTimelineChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createMilestoneTimelineStyles,
    createMotion: createMilestoneTimelineChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const { phases: __phases, milestones: __milestones, today: __today, timelineDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const phaseVariants = (motionResult?.phaseVariants ?? __phaseVariants_default) as typeof __phaseVariants_default;
  const diamondVariants = (motionResult?.diamondVariants ?? __diamondVariants_default) as typeof __diamondVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;
  const todayVariants = (motionResult?.todayVariants ?? __todayVariants_default) as typeof __todayVariants_default;
  const { margin, axis, phaseColors, phaseBand, milestone, milestoneLabel, todayMarker, timelineTrack } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ label: string; date: string; status: string }, string>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const timeScale = scaleTime({
    domain: timelineDomain,
    range: [0, innerWidth],
  });

  const trackY = innerHeight * 0.45;
  const bandY = trackY - phaseBand.height / 2;
  const todayX = timeScale(__today);

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {/* Timeline track line */}
          <line
            x1={0}
            y1={trackY}
            x2={innerWidth}
            y2={trackY}
            stroke={timelineTrack.stroke}
            strokeWidth={timelineTrack.strokeWidth}
          />

          {/* Phase bands */}
          {__phases.map((phase, i) => {
            const x1 = timeScale(phase.startDate);
            const x2 = timeScale(phase.endDate);
            const phaseWidth = x2 - x1;
            const color = phaseColors[phase.name] ?? phaseColors.Planning;

            return (
              <g key={`phase-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={x1}
                  y={bandY}
                  width={phaseWidth}
                  height={phaseBand.height}
                  rx={3}
                  fill={color}
                  opacity={phaseBand.opacity}
                  variants={phaseVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, `phase-${i}`, {
                      label: phase.name,
                      date: `${phase.startDate.toLocaleDateString('en', { month: 'short', year: 'numeric' })} – ${phase.endDate.toLocaleDateString('en', { month: 'short', year: 'numeric' })}`,
                      status: phase.status,
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
                {/* Phase label inside band */}
                <text
                  x={x1 + phaseWidth / 2}
                  y={bandY + phaseBand.height / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={phaseBand.labelFill}
                  fontSize={phaseBand.labelFontSize}
                  fontFamily={phaseBand.labelFontFamily}
                  fontWeight={phaseBand.labelFontWeight}
                  pointerEvents="none"
                >
                  {phase.name}
                </text>
              </g>
            );
          })}

          {/* Milestones */}
          {__milestones.map((m, i) => {
            const mx = timeScale(m.date);
            const isComplete = m.status === 'complete';
            const above = i % 2 === 0;
            const labelY = above ? bandY - 18 : bandY + phaseBand.height + 24;
            const stemY1 = above ? bandY - 4 : bandY + phaseBand.height + 4;
            const stemY2 = trackY;
            const size = milestone.size;

            // Diamond path centered at (mx, trackY)
            const diamondPath = `M${mx},${trackY - size} L${mx + size},${trackY} L${mx},${trackY + size} L${mx - size},${trackY} Z`;

            return (
              <g key={`milestone-${uid}-${i}`}>
                {/* Stem line from label to track */}
                <line
                  x1={mx}
                  y1={stemY1}
                  x2={mx}
                  y2={stemY2}
                  stroke={timelineTrack.stroke}
                  strokeWidth={0.5}
                  strokeDasharray="2,2"
                />

                {/* Diamond marker */}
                <AnimatedElement
                  animate={animate}
                  element="path"
                  d={diamondPath}
                  fill={isComplete ? milestone.completeFill : milestone.upcomingFill}
                  stroke={isComplete ? milestone.completeFill : milestone.upcomingStroke}
                  strokeWidth={milestone.strokeWidth}
                  variants={diamondVariants}
                  custom={i}
                  style={{ transformOrigin: `${mx}px ${trackY}px`, cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                    handleMouseMove(e, `ms-${i}`, {
                      label: m.label,
                      date: m.date.toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' }),
                      status: m.status,
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Milestone label */}
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={mx}
                  y={labelY}
                  textAnchor="middle"
                  fill={milestoneLabel.fill}
                  fontSize={milestoneLabel.fontSize}
                  fontFamily={milestoneLabel.fontFamily}
                  fontWeight={milestoneLabel.fontWeight}
                  variants={labelVariants}
                  custom={i}
                  pointerEvents="none"
                >
                  {m.label}
                </AnimatedElement>
              </g>
            );
          })}

          {/* Today marker */}
          <AnimatedElement
            animate={animate}
            element="g"
            variants={todayVariants}
          >
            <line
              x1={todayX}
              y1={0}
              x2={todayX}
              y2={innerHeight}
              stroke={todayMarker.stroke}
              strokeWidth={todayMarker.strokeWidth}
              strokeDasharray={todayMarker.strokeDasharray}
            />
            <text
              x={todayX}
              y={-4}
              textAnchor="middle"
              fill={todayMarker.labelFill}
              fontSize={todayMarker.labelFontSize}
              fontFamily={todayMarker.labelFontFamily}
              fontWeight={todayMarker.labelFontWeight}
            >
              Today
            </text>
          </AnimatedElement>

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                if (typeof v === 'number') return timeScale(new Date(v)) ?? null;
                if (typeof v === 'string') {
                  const d = new Date(v);
                  return isNaN(d.getTime()) ? null : timeScale(d) ?? null;
                }
                return null;
              },
              resolveY: (v) => {
                if (typeof v === 'number') return v;
                return trackY;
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

          {/* X-axis baseline */}
          <line
            x1={0}
            y1={innerHeight}
            x2={innerWidth}
            y2={innerHeight}
            stroke={axis.baselineStroke}
            strokeWidth={axis.baselineWidth}
          />

          <SmartAxisBottom
            top={innerHeight}
            scale={timeScale}
            innerWidth={innerWidth}
            innerHeight={innerHeight}
            numTicks={Math.max(4, Math.floor(innerWidth / 100))}
            stroke="transparent"
            tickStroke="transparent"
            tickLength={0}
            hideAxisLine
            hideTicks
            tickFormat={(v: Date | { valueOf(): number }) => {
              const d = v instanceof Date ? v : new Date(v.valueOf());
              return d.toLocaleDateString('en', { month: 'short', year: '2-digit' });
            }}
            tickLabelProps={{
              fill: axis.tickLabelColor,
              fontSize: axis.tickLabelFontSize,
              fontFamily: axis.tickLabelFontFamily,
              textAnchor: 'middle' as const,
              dy: '0.75em',
            }}
            onLabelTooltip={onLabelTooltip}
          />
        </Group>
      </svg>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
            <div>{data.date}</div>
            <div style={{ textTransform: 'capitalize', opacity: 0.8 }}>{data.status}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
