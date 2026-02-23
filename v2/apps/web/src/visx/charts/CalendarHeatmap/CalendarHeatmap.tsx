import React from 'react';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { getValue, resolveData } from './CalendarHeatmap.data';
import { createCalendarHeatmapStyles } from './CalendarHeatmap.styles';
import { createCalendarHeatmapMotion, cellVariants as __cellVariants_default } from './CalendarHeatmap.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface CalendarTooltipData {
  date: string;
  value: number;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_LABELS: { index: number; label: string }[] = [
  { index: 1, label: 'Mon' },
  { index: 3, label: 'Wed' },
  { index: 5, label: 'Fri' },
];

/** Map a value to one of the 5 color levels */
function getColorLevel(value: number, levels: string[]): string {
  if (value === 0) return levels[0];
  if (value <= 3) return levels[1];
  if (value <= 6) return levels[2];
  if (value <= 9) return levels[3];
  return levels[4];
}

/** Compute week index (column) within the year. Week 0 starts on Jan 1. */
function weekOfYear(date: Date): number {
  const jan1 = new Date(date.getFullYear(), 0, 1);
  const dayOfYear = Math.floor(
    (date.getTime() - jan1.getTime()) / (24 * 60 * 60 * 1000),
  );
  const jan1Day = jan1.getDay(); // 0=Sun
  return Math.floor((dayOfYear + jan1Day) / 7);
}

/** Format date string for tooltip display */
function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  const monthName = MONTH_NAMES[d.getMonth()];
  const day = d.getDate();
  const year = d.getFullYear();
  return `${monthName} ${day}, ${year}`;
}

export function CalendarHeatmap({
  width,
  height,
  animate = true,
  annotations, editorActive, selectedAnnotationId, onAnnotationSelect,
  styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createCalendarHeatmapStyles,
    createMotion: createCalendarHeatmapMotion,
    styleOverrides,
    motionOverrides,
  });
  const cellVariants = (motionResult?.cellVariants ?? __cellVariants_default) as typeof __cellVariants_default;
  const { calendarData: __data, maxValue } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, colorLevels, cellGap, cellRadius, monthLabel, dayLabel, legend } =
    mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<CalendarTooltipData>();

  const legendHeight = 32;
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom - legendHeight;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Calculate cell size from available space
  const totalWeeks = 53;
  const daysInWeek = 7;
  const cellSize = Math.max(
    1,
    Math.min(
      (innerWidth - (totalWeeks - 1) * cellGap) / totalWeeks,
      (innerHeight - (daysInWeek - 1) * cellGap) / daysInWeek,
    ),
  );

  // Pre-compute grid positions for each datum
  const cells = __data.map((d, i) => {
    const date = new Date(d.date + 'T00:00:00');
    const week = weekOfYear(date);
    const dayOfWeek = date.getDay(); // 0=Sun, 1=Mon ... 6=Sat
    return {
      datum: d,
      index: i,
      week,
      dayOfWeek,
      x: week * (cellSize + cellGap),
      y: dayOfWeek * (cellSize + cellGap),
      fill: getColorLevel(getValue(d), colorLevels as unknown as string[]),
    };
  });

  // Compute month label positions: first week where the month appears
  const monthStarts: { month: number; week: number }[] = [];
  for (let m = 0; m < 12; m++) {
    const firstOfMonth = new Date(2024, m, 1);
    monthStarts.push({ month: m, week: weekOfYear(firstOfMonth) });
  }

  // Legend dimensions
  const legendCellSize = 10;
  const legendCellGap = 3;
  const legendLabelCount = colorLevels.length;
  const legendTotalWidth =
    legendLabelCount * legendCellSize + (legendLabelCount - 1) * legendCellGap;
  const legendX = margin.left + (innerWidth - legendTotalWidth) / 2 - 30;
  const legendY = height - legendHeight + 4;

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {/* Month labels along the top */}
          {monthStarts.map((ms) => (
            <text
              key={`month-${uid}-${ms.month}`}
              x={ms.week * (cellSize + cellGap)}
              y={-8}
              textAnchor="start"
              fill={monthLabel.fill}
              fontSize={monthLabel.fontSize}
              fontFamily={monthLabel.fontFamily}
              fontWeight={monthLabel.fontWeight}
            >
              {MONTH_NAMES[ms.month]}
            </text>
          ))}

          {/* Day-of-week labels on the left (Mon, Wed, Fri) */}
          {DAY_LABELS.map((dl) => (
            <text
              key={`day-${uid}-${dl.index}`}
              x={-6}
              y={dl.index * (cellSize + cellGap) + cellSize / 2}
              textAnchor="end"
              dominantBaseline="middle"
              fill={dayLabel.fill}
              fontSize={dayLabel.fontSize}
              fontFamily={dayLabel.fontFamily}
              fontWeight={dayLabel.fontWeight}
            >
              {dl.label}
            </text>
          ))}

          {/* Calendar cells */}
          {cells.map((c) => {
            const isHovered = hoveredIndex === c.index;

            return (
              <AnimatedElement
                key={`cell-${uid}-${c.index}`}
                animate={animate}
                element="rect"
                x={c.x}
                y={c.y}
                width={Math.max(0, cellSize)}
                height={Math.max(0, cellSize)}
                rx={cellRadius}
                fill={c.fill}
                stroke={isHovered ? tokens.colors.textPrimary : 'none'}
                strokeWidth={isHovered ? 1.5 : 0}
                variants={cellVariants}
                custom={c.week}
                style={{ cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                  handleMouseMove(e, c.index, { date: c.datum.date, value: c.datum.value })
                }
                onMouseLeave={handleMouseLeave}
              />
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const gridWidth = totalWeeks * (cellSize + cellGap) - cellGap;
            const gridHeight = daysInWeek * (cellSize + cellGap) - cellGap;
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth: gridWidth,
              innerHeight: gridHeight,
              resolveX: (v) => {
                if (typeof v === 'number') return (v / totalWeeks) * gridWidth;
                return null;
              },
              resolveY: (v) => {
                if (typeof v === 'number') return (v / daysInWeek) * gridHeight;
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

        {/* Legend: Less ... More */}
        <Group>
          <text
            x={legendX - 4}
            y={legendY + legendCellSize / 2}
            textAnchor="end"
            dominantBaseline="middle"
            fill={legend.textColor}
            fontSize={legend.fontSize}
            fontFamily={legend.fontFamily}
          >
            Less
          </text>
          {(colorLevels as unknown as string[]).map((color, i) => (
            <rect
              key={`legend-${uid}-${i}`}
              x={legendX + i * (legendCellSize + legendCellGap)}
              y={legendY}
              width={legendCellSize}
              height={legendCellSize}
              rx={1}
              fill={color}
            />
          ))}
          <text
            x={
              legendX +
              legendLabelCount * (legendCellSize + legendCellGap) +
              4
            }
            y={legendY + legendCellSize / 2}
            textAnchor="start"
            dominantBaseline="middle"
            fill={legend.textColor}
            fontSize={legend.fontSize}
            fontFamily={legend.fontFamily}
          >
            More
          </text>
        </Group>
      </svg>

      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div><strong>{formatDate(data.date)}</strong></div>
            <div>
              {data.value} {data.value === 1 ? 'contribution' : 'contributions'}
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
