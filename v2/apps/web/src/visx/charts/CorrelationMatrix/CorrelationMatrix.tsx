import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, MatrixFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { getRow, getCol, getValue, resolveData } from './CorrelationMatrix.data';
import { createCorrelationStyles } from './CorrelationMatrix.styles';
import { createCorrelationMatrixMotion, cellVariants as __cellVariants_default } from './CorrelationMatrix.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface CorrelationTooltipData {
  row: string;
  col: string;
  value: number;
}

export function CorrelationMatrix({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createCorrelationStyles,
    createMotion: createCorrelationMatrixMotion,
    styleOverrides,
    motionOverrides,
  });
  const cellVariants = (motionResult?.cellVariants ?? __cellVariants_default) as typeof __cellVariants_default;

  const { correlationData: __data, variables } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, positiveColor, negativeColor, zeroColor, cellPadding, label, valueText } =
    mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<CorrelationTooltipData, string>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const gridSize = Math.min(innerWidth, innerHeight);

  const xScale = scaleBand<string>({
    domain: variables,
    range: [0, gridSize],
    padding: 0.05,
  });

  const yScale = scaleBand<string>({
    domain: variables,
    range: [0, gridSize],
    padding: 0.05,
  });

  const cellSize = Math.min(xScale.bandwidth(), yScale.bandwidth());
  const maxRadius = (cellSize - cellPadding * 2) / 2;

  /** Interpolate between negative (red), zero (gray), and positive (blue). */
  const colorScale = scaleLinear<string>({
    domain: [-1, 0, 1],
    range: [negativeColor, zeroColor, positiveColor],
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
        colLabelRotation={-45}
        labelStyle={{
          fill: label.fill,
          fontSize: label.fontSize,
          fontFamily: label.fontFamily,
          fontWeight: label.fontWeight,
        }}
      >
        {/* Cell backgrounds */}
        {__data.map((d) => {
          const cellX = xScale(getCol(d)) ?? 0;
          const cellY = yScale(getRow(d)) ?? 0;
          return (
            <rect
              key={`bg-${uid}-${getRow(d)}-${getCol(d)}`}
              x={cellX}
              y={cellY}
              width={cellSize}
              height={cellSize}
              fill="transparent"
              stroke={tokens.colors.borderLight}
              strokeWidth={0.5}
            />
          );
        })}

        {/* Correlation circles + value text */}
        {__data.map((d) => {
          const row = getRow(d);
          const col = getCol(d);
          const value = getValue(d);
          const absValue = Math.abs(value);

          const cx = (xScale(col) ?? 0) + cellSize / 2;
          const cy = (yScale(row) ?? 0) + cellSize / 2;
          const r = Math.max(2, absValue * maxRadius);
          const fill = colorScale(value) as string;

          const rowIdx = variables.indexOf(row);
          const colIdx = variables.indexOf(col);
          const staggerIndex = rowIdx * variables.length + colIdx;
          const cellKey = `${row}-${col}`;

          const isHovered = hoveredKey === cellKey;

          return (
            <g key={`cell-${uid}-${row}-${col}`}>
              <AnimatedElement
                animate={animate}
                element="circle"
                cx={cx}
                cy={cy}
                r={r}
                fill={fill}
                fillOpacity={0.85}
                stroke={isHovered ? tokens.colors.textPrimary : 'none'}
                strokeWidth={isHovered ? 1.5 : 0}
                variants={cellVariants}
                custom={staggerIndex}
                style={{ cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent) =>
                  handleMouseMove(e, cellKey, { row, col, value })
                }
                onMouseLeave={handleMouseLeave}
              />
              <text
                x={cx}
                y={cy}
                textAnchor="middle"
                dominantBaseline="central"
                fill={valueText.fill}
                fontSize={valueText.fontSize}
                fontFamily={valueText.fontFamily}
                fontWeight={valueText.fontWeight}
                pointerEvents="none"
              >
                {value.toFixed(2)}
              </text>
            </g>
          );
        })}

        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'cartesian',
            innerWidth: gridSize,
            innerHeight: gridSize,
            resolveX: (v) => {
              if (typeof v === 'string') {
                const bandX = xScale(v);
                return bandX != null ? bandX + cellSize / 2 : null;
              }
              return null;
            },
            resolveY: (v) => {
              if (typeof v === 'string') {
                const bandY = yScale(v);
                return bandY != null ? bandY + cellSize / 2 : null;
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
            <div>
              <strong>{data.row}</strong> x <strong>{data.col}</strong>
            </div>
            <div>
              r = {data.value.toFixed(2)}
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
