import React from 'react';
import { scaleLinear } from '@visx/scale';
import { AxisTop } from '@visx/axis';
import { GridColumns } from '@visx/grid';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { milestones, getName, getStartWeek, getEndWeek, getPhase, getDurationWeeks, currentWeek, resolveData } from './DealTimelineChart.data';
import type { DealTimelineDatum } from './DealTimelineChart.data';
import { createDealTimelineStyles } from './DealTimelineChart.styles';
import { createDealTimelineChartMotion, barVariants as __barVariants_default, milestoneVariants as __milestoneVariants_default } from './DealTimelineChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface TooltipData {
  name: string;
  startWeek: number;
  endWeek: number;
  duration: number;
  phase: string;
}

export function DealTimelineChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createDealTimelineStyles,
    createMotion: createDealTimelineChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const milestoneVariants = (motionResult?.milestoneVariants ?? __milestoneVariants_default) as typeof __milestoneVariants_default;
  const { workstreams: __data, phases, totalWeeks, weekDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const {
    margin,
    axis,
    grid,
    phaseColors,
    bar,
    row,
    milestone,
    milestoneLabel,
    todayLine,
    workstreamLabel,
  } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData, string>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({
    domain: weekDomain,
    range: [0, innerWidth],
  });

  const totalRows = __data.length;
  const rowHeight = Math.min(row.spacing, innerHeight / totalRows);

  const todayX = xScale(currentWeek);

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {/* Vertical grid */}
          <GridColumns
            scale={xScale}
            height={totalRows * rowHeight}
            stroke={grid.stroke}
            strokeOpacity={grid.strokeOpacity}
            strokeDasharray={grid.strokeDasharray}
            numTicks={10}
          />

          {/* Top axis */}
          <AxisTop
            top={0}
            scale={xScale}
            numTicks={10}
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
              dy: '-0.5em',
            }}
            tickFormat={(v) => `W${v}`}
          />

          {/* Baseline */}
          <line
            x1={0}
            y1={0}
            x2={innerWidth}
            y2={0}
            stroke={axis.baselineStroke}
            strokeWidth={axis.baselineWidth}
          />

          {/* Workstream bars */}
          {__data.map((ws, i) => {
            const y = i * rowHeight;
            const barX = xScale(getStartWeek(ws));
            const barEndX = xScale(getEndWeek(ws));
            const barW = Math.max(barEndX - barX, 1);
            const barY = y + (rowHeight - bar.height) / 2;
            const phaseColor = phaseColors[getPhase(ws)] ?? phaseColors.analysis;
            const isHovered = hoveredKey === ws.id;

            return (
              <g key={`ws-${uid}-${ws.id}`}>
                {/* Workstream label */}
                <text
                  x={-12}
                  y={barY + bar.height / 2}
                  textAnchor="end"
                  dominantBaseline="middle"
                  fontSize={workstreamLabel.fontSize}
                  fontWeight={workstreamLabel.fontWeight}
                  fontFamily={workstreamLabel.fontFamily}
                  fill={workstreamLabel.fill}
                  pointerEvents="none"
                >
                  {getName(ws)}
                </text>

                {/* Bar */}
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={barX}
                  y={barY}
                  width={barW}
                  height={bar.height}
                  rx={bar.borderRadius}
                  fill={phaseColor}
                  opacity={isHovered ? 1 : bar.opacity}
                  variants={barVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, ws.id, {
                      name: getName(ws),
                      startWeek: getStartWeek(ws),
                      endWeek: getEndWeek(ws),
                      duration: getDurationWeeks(ws),
                      phase: getPhase(ws),
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />

                {/* Duration label inside bar */}
                {barW > 40 && (
                  <text
                    x={barX + barW / 2}
                    y={barY + bar.height / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={9}
                    fontFamily={workstreamLabel.fontFamily}
                    fill={tokens.colors.surface}
                    fontWeight={600}
                    pointerEvents="none"
                  >
                    {getDurationWeeks(ws)}w
                  </text>
                )}
              </g>
            );
          })}

          {/* Milestone diamonds */}
          {milestones.map((m, i) => {
            const mx = xScale(m.week);
            const my = -16;
            const s = milestone.size;

            return (
              <g key={`milestone-${uid}-${m.id}`}>
                <AnimatedElement
                  animate={animate}
                  element="polygon"
                  points={`${mx},${my - s} ${mx + s},${my} ${mx},${my + s} ${mx - s},${my}`}
                  fill={milestone.fill}
                  stroke={milestone.stroke}
                  strokeWidth={milestone.strokeWidth}
                  variants={milestoneVariants}
                  custom={i}
                />
                {/* Milestone label below diamond with vertical connector */}
                <line
                  x1={mx}
                  y1={my + s + 1}
                  x2={mx}
                  y2={0}
                  stroke={milestone.fill}
                  strokeWidth={0.5}
                  strokeDasharray="2 2"
                  opacity={0.4}
                  pointerEvents="none"
                />
                <text
                  x={mx}
                  y={my - s - 4}
                  textAnchor="middle"
                  fontSize={milestoneLabel.fontSize}
                  fontFamily={milestoneLabel.fontFamily}
                  fill={milestoneLabel.fill}
                  fontWeight={milestoneLabel.fontWeight}
                  pointerEvents="none"
                >
                  {m.name}
                </text>
              </g>
            );
          })}

          {/* Today line */}
          {todayX >= 0 && todayX <= innerWidth && (
            <>
              <line
                x1={todayX}
                y1={-8}
                x2={todayX}
                y2={totalRows * rowHeight}
                stroke={todayLine.stroke}
                strokeWidth={todayLine.strokeWidth}
                strokeDasharray={todayLine.strokeDasharray}
                pointerEvents="none"
              />
              <text
                x={todayX}
                y={totalRows * rowHeight + 14}
                textAnchor="middle"
                fontSize={9}
                fontFamily={axis.tickLabelFontFamily}
                fill={todayLine.stroke}
                fontWeight={600}
                pointerEvents="none"
              >
                Today (W{currentWeek})
              </text>
            </>
          )}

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
                if (typeof v === 'number') {
                  const idx = Math.round(v);
                  return idx >= 0 && idx < totalRows ? idx * rowHeight + rowHeight / 2 : null;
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
        </Group>
      </svg>

      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600 }}>{data.name}</div>
            <div>Week {data.startWeek} &ndash; Week {data.endWeek}</div>
            <div>Duration: {data.duration} weeks</div>
            <div style={{ textTransform: 'capitalize' }}>Phase: {data.phase}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
