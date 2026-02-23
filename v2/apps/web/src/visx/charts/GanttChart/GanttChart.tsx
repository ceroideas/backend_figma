import React from 'react';
import { scaleTime } from '@visx/scale';
import { scaleLinear } from '@visx/scale';
import { AxisTop } from '@visx/axis';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { getName, getPhase, getStart, getEnd, getProgress, getDurationDays, formatDate, resolveData } from './GanttChart.data';
import type { GanttTask } from './GanttChart.data';
import { createGanttStyles } from './GanttChart.styles';
import { createGanttChartMotion, barVariants as __barVariants_default } from './GanttChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface TooltipDatum {
  name: string;
  phase: string;
  start: Date;
  end: Date;
  duration: number;
  progress: number;
}

export function GanttChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createGanttStyles,
    createMotion: createGanttChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const { ganttData: __data, phases, timeDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, phaseColors, bar, row, todayLine, phaseLabel, taskLabel } = mergedStyles;
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipDatum, string>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Time scale for x-axis
  const xScale = scaleTime({
    domain: timeDomain,
    range: [0, innerWidth],
    nice: true,
  });

  // Dummy yScale for CartesianFrame (rows are manually positioned)
  const yScale = scaleLinear({
    domain: [0, innerHeight],
    range: [innerHeight, 0],
  });

  // Build row layout: phase headers + tasks
  type RowEntry =
    | { type: 'phase'; phase: string; index: number }
    | { type: 'task'; task: GanttTask; index: number };

  const rows: RowEntry[] = [];
  let rowIndex = 0;
  for (const phase of phases) {
    rows.push({ type: 'phase', phase, index: rowIndex });
    rowIndex++;
    const phaseTasks = __data.filter((d) => getPhase(d) === phase);
    for (const task of phaseTasks) {
      rows.push({ type: 'task', task, index: rowIndex });
      rowIndex++;
    }
  }

  const totalRows = rowIndex;
  const rowHeight = Math.min(row.spacing, innerHeight / totalRows);

  // Pre-compute animation stagger index for each task row
  const taskAnimIndices = new Map<string, number>();
  let animIdx = 0;
  for (const entry of rows) {
    if (entry.type === 'task') {
      taskAnimIndices.set(entry.task.id, animIdx++);
    }
  }

  // "Today" line positioned at a reasonable mid-project date
  const today = new Date('2025-03-15');
  const todayX = xScale(today);

  return (
    <div style={{ position: 'relative' }}>
      <CartesianFrame
        width={width}
        height={height}
        margin={margin}
        xScale={xScale}
        yScale={yScale}
        axis={axis}
        grid={grid}
        useSmartAxis
        showGridColumns
        numTicksX={6}
      >
          {/* Top axis with month labels */}
          <AxisTop
            top={0}
            scale={xScale}
            numTicks={6}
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
          />

          {/* Baseline under top axis */}
          <line
            x1={0}
            y1={0}
            x2={innerWidth}
            y2={0}
            stroke={axis.baselineStroke}
            strokeWidth={axis.baselineWidth}
          />

          {/* Rows: phase headers and task bars */}
          {rows.map((entry) => {
            const y = entry.index * rowHeight;

            if (entry.type === 'phase') {
              return (
                <g key={`phase-${uid}-${entry.phase}`}>
                  {/* Phase label to the left */}
                  <text
                    x={-12}
                    y={y + rowHeight / 2}
                    textAnchor="end"
                    dominantBaseline="middle"
                    fontSize={phaseLabel.fontSize}
                    fontWeight={phaseLabel.fontWeight}
                    fontFamily={phaseLabel.fontFamily}
                    fill={phaseLabel.fill}
                    pointerEvents="none"
                  >
                    {entry.phase}
                  </text>
                  {/* Subtle separator line */}
                  <line
                    x1={0}
                    y1={y + rowHeight - 1}
                    x2={innerWidth}
                    y2={y + rowHeight - 1}
                    stroke={grid.stroke}
                    strokeOpacity={0.5}
                  />
                </g>
              );
            }

            // Task row
            const task = entry.task;
            const barX = xScale(getStart(task));
            const barEndX = xScale(getEnd(task));
            const barW = Math.max(barEndX - barX, 1);
            const barY = y + (rowHeight - bar.height) / 2;
            const progressW = barW * getProgress(task);
            const phaseColor = phaseColors[getPhase(task)] ?? phaseColors.Planning;
            const isHovered = hoveredKey === task.id;
            const currentTaskIndex = taskAnimIndices.get(task.id) ?? 0;

            return (
              <g key={`task-${uid}-${task.id}`}>
                {/* Task name label */}
                <text
                  x={-12}
                  y={barY + bar.height / 2}
                  textAnchor="end"
                  dominantBaseline="middle"
                  fontSize={taskLabel.fontSize}
                  fontWeight={taskLabel.fontWeight}
                  fontFamily={taskLabel.fontFamily}
                  fill={taskLabel.fill}
                  pointerEvents="none"
                >
                  {getName(task)}
                </text>

                {/* Background bar (full duration) */}
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={barX}
                  y={barY}
                  width={barW}
                  height={bar.height}
                  rx={bar.borderRadius}
                  fill={phaseColor}
                  opacity={isHovered ? bar.progressOpacity : bar.opacity}
                  variants={barVariants}
                  custom={currentTaskIndex}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, task.id, {
                      name: getName(task),
                      phase: getPhase(task),
                      start: getStart(task),
                      end: getEnd(task),
                      duration: getDurationDays(task),
                      progress: getProgress(task),
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />

                {/* Progress overlay (darker, filled portion) */}
                {progressW > 0 && (
                  <AnimatedElement
                    animate={animate}
                    element="rect"
                    x={barX}
                    y={barY}
                    width={progressW}
                    height={bar.height}
                    rx={bar.borderRadius}
                    fill={phaseColor}
                    opacity={bar.progressOpacity}
                    variants={barVariants}
                    custom={currentTaskIndex}
                    pointerEvents="none"
                  />
                )}
              </g>
            );
          })}

          {/* Today line */}
          {todayX >= 0 && todayX <= innerWidth && (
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
          )}
          {todayX >= 0 && todayX <= innerWidth && (
            <text
              x={todayX}
              y={-12}
              textAnchor="middle"
              fontSize={9}
              fontFamily={axis.tickLabelFontFamily}
              fill={todayLine.stroke}
              fontWeight={600}
              pointerEvents="none"
            >
              Today
            </text>
          )}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                if (typeof v === 'string') {
                  const d = new Date(v);
                  return isNaN(d.getTime()) ? null : xScale(d) ?? null;
                }
                return xScale(new Date(v)) ?? null;
              },
              resolveY: (v) => {
                // Map row index to pixel y
                const rowY = v * rowHeight + rowHeight / 2;
                return rowY >= 0 && rowY <= totalRows * rowHeight ? rowY : null;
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
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.name}</div>
            <div style={{ color: tokens.colors.textMuted, fontSize: 11 }}>{data.phase}</div>
            <div>{formatDate(data.start)} &ndash; {formatDate(data.end)}</div>
            <div>Duration: {data.duration} days</div>
            <div>Progress: {Math.round(data.progress * 100)}%</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
