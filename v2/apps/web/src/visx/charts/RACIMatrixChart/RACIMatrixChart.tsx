import React from 'react';
import { scaleBand } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, MatrixFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData, getActivity, getRole, getValue, raciLabels } from './RACIMatrixChart.data';
import type { RACIType } from './RACIMatrixChart.data';
import { createRACIMatrixStyles } from './RACIMatrixChart.styles';
import { createRACIMatrixChartMotion, cellVariants as __cellVariants_default } from './RACIMatrixChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function RACIMatrixChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createRACIMatrixStyles,
    createMotion: createRACIMatrixChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const cellVariants = (motionResult?.cellVariants ?? __cellVariants_default) as typeof __cellVariants_default;
  const { raciData: __data, activities, roles } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ activity: string; role: string; value: string; label: string }, string>();

  const {
    margin,
    cellColors,
    cellTextColors,
    cellPadding,
    cellText,
    rowLabel,
    colLabel,
    headerLabel,
    legend,
  } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const gridWidth = Math.min(innerWidth, roles.length * 70);
  const gridHeight = Math.min(innerHeight, activities.length * 40);

  const xScale = scaleBand<string>({
    domain: roles,
    range: [0, gridWidth],
    padding: 0.05,
  });

  const yScale = scaleBand<string>({
    domain: activities,
    range: [0, gridHeight],
    padding: 0.05,
  });

  const cellWidth = xScale.bandwidth();
  const cellHeight = yScale.bandwidth();

  const legendEntries: { type: RACIType; label: string }[] = [
    { type: 'R', label: 'Responsible' },
    { type: 'A', label: 'Accountable' },
    { type: 'C', label: 'Consulted' },
    { type: 'I', label: 'Informed' },
  ];

  return (
    <div style={{ position: 'relative' }}>
      <MatrixFrame
        width={width}
        height={height}
        margin={margin}
        rowScale={yScale}
        colScale={xScale}
        colLabelPosition="top"
        colTitle="Roles"
        rowTitle="Activities"
        colTitleOffset={-40}
        rowTitleOffset={-50}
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
        titleStyle={{
          fill: headerLabel.fill,
          fontSize: headerLabel.fontSize,
          fontFamily: headerLabel.fontFamily,
          fontWeight: headerLabel.fontWeight,
        }}
      >
        {/* Matrix cells */}
        {__data.map((d) => {
          const activity = getActivity(d);
          const role = getRole(d);
          const value = getValue(d);
          if (!value) return null;

          const cellX = xScale(role) ?? 0;
          const cellY = yScale(activity) ?? 0;
          const fill = cellColors[value] ?? 'transparent';
          const textFill = cellTextColors[value] ?? cellText.fontSize;

          const rowIdx = activities.indexOf(activity);
          const colIdx = roles.indexOf(role);
          const staggerIndex = rowIdx + colIdx;
          const cellKey = `${activity}-${role}`;
          const isHovered = hoveredKey === cellKey;

          return (
            <g key={`cell-${uid}-${activity}-${role}`}>
              <AnimatedElement
                animate={animate}
                element="rect"
                x={cellX + cellPadding}
                y={cellY + cellPadding}
                width={cellWidth - cellPadding * 2}
                height={cellHeight - cellPadding * 2}
                rx={2}
                fill={fill}
                opacity={isHovered ? 0.8 : 1}
                variants={cellVariants}
                custom={staggerIndex}
                onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                  handleMouseMove(e, cellKey, {
                    activity,
                    role,
                    value,
                    label: raciLabels[value as RACIType] ?? value,
                  })
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: 'pointer' }}
              />
              <text
                x={cellX + cellWidth / 2}
                y={cellY + cellHeight / 2}
                textAnchor="middle"
                dominantBaseline="central"
                fill={textFill}
                fontSize={cellText.fontSize}
                fontFamily={cellText.fontFamily}
                fontWeight={cellText.fontWeight}
                pointerEvents="none"
              >
                {value}
              </text>
            </g>
          );
        })}

        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'matrix',
            innerWidth: gridWidth,
            innerHeight: gridHeight,
            resolveX: (v) => {
              if (typeof v === 'string') {
                const pos = xScale(v);
                return pos != null ? pos + cellWidth / 2 : null;
              }
              return null;
            },
            resolveY: (v) => {
              if (typeof v === 'string') {
                const pos = yScale(v);
                return pos != null ? pos + cellHeight / 2 : null;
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.activity}</div>
            <div>{data.role}: {data.label} ({data.value})</div>
          </>
        )}
      </ChartTooltip>

      {/* Legend */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: legend.itemGap,
          marginTop: 8,
          flexWrap: 'wrap',
        }}
      >
        {legendEntries.map((entry) => (
          <div key={entry.type} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div
              style={{
                width: legend.dotSize,
                height: legend.dotSize,
                borderRadius: 2,
                background: cellColors[entry.type],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 7,
                fontWeight: 700,
                color: cellTextColors[entry.type],
                lineHeight: 1,
              }}
            >
              {entry.type}
            </div>
            <span
              style={{
                fontSize: legend.fontSize,
                fontFamily: legend.fontFamily,
                color: legend.color,
              }}
            >
              {entry.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
