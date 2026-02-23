import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, MatrixFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData } from './CohortRetentionChart.data';
import { createCohortRetentionStyles } from './CohortRetentionChart.styles';
import { createCohortRetentionChartMotion, cellVariants as __cellVariants_default } from './CohortRetentionChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface CohortTooltipData {
  cohort: string;
  month: number;
  retention: number;
}

export function CohortRetentionChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createCohortRetentionStyles,
    createMotion: createCohortRetentionChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const cellVariants = (motionResult?.cellVariants ?? __cellVariants_default) as typeof __cellVariants_default;
  const { cohortData: __data, cohorts, maxMonth } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, colorRange, cellRadius, cellPadding, cellText, rowLabel, colLabel, avgLabel } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<CohortTooltipData, string>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const avgColumnWidth = 50;
  const gridWidth = innerWidth - avgColumnWidth;

  const months = Array.from({ length: maxMonth + 1 }, (_, i) => i);
  const monthLabels = months.map(String);

  const yScale = scaleBand<string>({
    domain: cohorts,
    range: [0, innerHeight],
    padding: 0.08,
  });

  const xScale = scaleBand<string>({
    domain: monthLabels,
    range: [0, gridWidth],
    padding: 0.08,
  });

  const colorScale = scaleLinear<string>({
    domain: [0, 100],
    range: colorRange,
  });

  const cellWidth = xScale.bandwidth() - cellPadding;
  const cellHeight = yScale.bandwidth() - cellPadding;

  const averages = cohorts.map((cohort) => {
    const rows = __data.filter((d) => d.cohort === cohort && d.month > 0);
    if (rows.length === 0) return { cohort, avg: 100 };
    const avg = rows.reduce((sum, r) => sum + r.retention, 0) / rows.length;
    return { cohort, avg: Math.round(avg * 10) / 10 };
  });

  /** Determine text color: light text on dark cells, dark text on light cells */
  function getCellTextColor(retention: number): string {
    return retention > 60 ? tokens.colors.surface : (cellText.fill as string);
  }

  // Build cell data from the resolved dataset
  const cells: Array<{
    cohort: string;
    month: number;
    retention: number;
    rowIndex: number;
    colIndex: number;
  }> = [];

  cohorts.forEach((cohort, ci) => {
    const cohortRows = __data.filter((d) => d.cohort === cohort);
    cohortRows.forEach((d) => {
      cells.push({ cohort, month: d.month, retention: d.retention, rowIndex: ci, colIndex: d.month });
    });
  });

  return (
    <div style={{ position: 'relative' }}>
      <MatrixFrame
        width={width}
        height={height}
        margin={margin}
        rowScale={yScale}
        colScale={xScale}
        colLabelPosition="top"
        labelStyle={{
          fill: colLabel.fill,
          fontSize: colLabel.fontSize,
          fontFamily: colLabel.fontFamily,
          fontWeight: colLabel.fontWeight,
        }}
        rowLabelProps={(label) => ({
          fill: rowLabel.fill,
          fontSize: rowLabel.fontSize,
          fontFamily: rowLabel.fontFamily,
          fontWeight: rowLabel.fontWeight,
          children: label,
        })}
        colLabelProps={(label) => ({
          children: Number(label) === 0 ? 'M0' : `M${label}`,
        })}
      >
        {/* Avg header */}
        <text
          x={gridWidth + avgColumnWidth / 2}
          y={-8}
          textAnchor="middle"
          fill={avgLabel.fill}
          fontSize={avgLabel.fontSize}
          fontFamily={avgLabel.fontFamily}
          fontWeight={avgLabel.fontWeight}
        >
          Avg
        </text>

        {/* Heatmap cells */}
        {cells.map((c) => {
          const x = (xScale(String(c.month)) ?? 0) + cellPadding / 2;
          const y = (yScale(c.cohort) ?? 0) + cellPadding / 2;
          const fill = colorScale(c.retention) as string;
          const staggerIndex = c.rowIndex * 12 + c.colIndex;
          const cellKey = `${c.rowIndex}-${c.colIndex}`;
          const isHovered = hoveredKey === cellKey;
          const textColor = getCellTextColor(c.retention);

          return (
            <React.Fragment key={`cell-${uid}-${c.rowIndex}-${c.colIndex}`}>
              <AnimatedElement
                animate={animate}
                element="rect"
                x={x}
                y={y}
                width={Math.max(0, cellWidth)}
                height={Math.max(0, cellHeight)}
                rx={cellRadius}
                fill={fill}
                stroke={isHovered ? tokens.colors.textPrimary : 'none'}
                strokeWidth={isHovered ? 2 : 0}
                variants={cellVariants}
                custom={staggerIndex}
                style={{ cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                  handleMouseMove(e, cellKey, { cohort: c.cohort, month: c.month, retention: c.retention })
                }
                onMouseLeave={handleMouseLeave}
              />
              {/* Cell value text */}
              {cellWidth > 24 && cellHeight > 14 && (
                <text
                  x={x + cellWidth / 2}
                  y={y + cellHeight / 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={textColor}
                  fontSize={cellText.fontSize}
                  fontFamily={cellText.fontFamily}
                  fontWeight={cellText.fontWeight}
                  pointerEvents="none"
                >
                  {Math.round(c.retention)}%
                </text>
              )}
            </React.Fragment>
          );
        })}

        {/* Row averages */}
        {averages.map((a) => {
          const y = (yScale(a.cohort) ?? 0) + yScale.bandwidth() / 2;
          return (
            <text
              key={`avg-${uid}-${a.cohort}`}
              x={gridWidth + avgColumnWidth / 2}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={avgLabel.fill}
              fontSize={avgLabel.fontSize}
              fontFamily={avgLabel.fontFamily}
              fontWeight={avgLabel.fontWeight}
            >
              {a.avg}%
            </text>
          );
        })}

        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'cartesian',
            innerWidth,
            innerHeight,
            resolveX: (v) => {
              if (typeof v === 'number') {
                const pos = xScale(String(v));
                return pos != null ? pos + xScale.bandwidth() / 2 : null;
              }
              return null;
            },
            resolveY: (v) => {
              if (typeof v === 'string') {
                const pos = yScale(v);
                return pos != null ? pos + yScale.bandwidth() / 2 : null;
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
      </MatrixFrame>

      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600 }}>{data.cohort} Cohort</div>
            <div>Month {data.month}: {data.retention}%</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
