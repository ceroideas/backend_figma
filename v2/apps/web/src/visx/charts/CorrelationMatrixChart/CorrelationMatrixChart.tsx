import React from 'react';
import { scaleBand } from '@visx/scale';
import { interpolateRgb } from 'd3-interpolate';
import { resolveData } from './CorrelationMatrixChart.data';
import type { CorrelationMatrixChartDatum } from './CorrelationMatrixChart.data';
import { createCorrelationMatrixStyles } from './CorrelationMatrixChart.styles';
import { createCorrelationMatrixChartMotion, cellVariants as __cellVariants_default, textVariants as __textVariants_default } from './CorrelationMatrixChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, MatrixFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { AnnotationLayer } from '@core/components';

export function CorrelationMatrixChart({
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
    createStyles: createCorrelationMatrixStyles,
    createMotion: createCorrelationMatrixChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const cellVariants = (motionResult?.cellVariants ?? __cellVariants_default) as typeof __cellVariants_default;
  const textVariants = (motionResult?.textVariants ?? __textVariants_default) as typeof __textVariants_default;

  const { cells: __data, assetClasses, matrixSize } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ rowLabel: string; colLabel: string; value: number }>();

  const { margin, positiveColor, negativeColor, neutralColor, cellStroke, cellStrokeWidth, cellLabel, axisLabel } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const gridSize = Math.min(innerWidth, innerHeight);

  // Convert to scaleBand positioning for MatrixFrame compatibility
  const xScale = scaleBand<string>({
    domain: assetClasses,
    range: [0, gridSize],
    padding: 0,
  });

  const yScale = scaleBand<string>({
    domain: assetClasses,
    range: [0, gridSize],
    padding: 0,
  });

  const cellSize = gridSize / matrixSize;

  // Color interpolation: -1 (red) -> 0 (white) -> +1 (blue)
  const negInterp = interpolateRgb(neutralColor, negativeColor);
  const posInterp = interpolateRgb(neutralColor, positiveColor);

  const getColor = (v: number): string => {
    if (v >= 0) return posInterp(v);
    return negInterp(-v);
  };

  // Text color: white on dark cells, dark on light cells
  const getTextColor = (v: number): string => {
    const abs = Math.abs(v);
    return abs > 0.5 ? tokens.colors.surface : tokens.colors.textPrimary;
  };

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
          fill: axisLabel.fill,
          fontSize: axisLabel.fontSize,
          fontFamily: axisLabel.fontFamily,
          fontWeight: axisLabel.fontWeight,
        }}
      >
        {/* Matrix cells */}
        {__data.map((cell, i) => {
          const x = cell.col * cellSize;
          const y = cell.row * cellSize;
          const diag = cell.row + cell.col; // diagonal index for stagger
          const color = getColor(cell.value);
          const textColor = getTextColor(cell.value);

          return (
            <g
              key={`cell-${uid}-${i}`}
              onMouseMove={(e: React.MouseEvent<SVGGElement>) =>
                handleMouseMove(e, i, {
                  rowLabel: cell.rowLabel,
                  colLabel: cell.colLabel,
                  value: cell.value,
                })
              }
              onMouseLeave={handleMouseLeave}
              style={{ cursor: 'pointer' }}
            >
              <AnimatedElement
                animate={animate}
                element="rect"
                x={x}
                y={y}
                width={cellSize}
                height={cellSize}
                fill={color}
                stroke={cellStroke}
                strokeWidth={cellStrokeWidth}
                variants={cellVariants}
                custom={diag}
              />
              <AnimatedElement
                animate={animate}
                element="text"
                x={x + cellSize / 2}
                y={y + cellSize / 2}
                textAnchor="middle"
                dominantBaseline="central"
                fill={textColor}
                fontSize={cellLabel.fontSize}
                fontFamily={cellLabel.fontFamily}
                fontWeight={cellLabel.fontWeight}
                variants={textVariants}
                custom={diag}
                pointerEvents="none"
              >
                {cell.value.toFixed(2)}
              </AnimatedElement>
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
              if (typeof v === 'number') return v * cellSize + cellSize / 2;
              const idx = assetClasses.indexOf(v);
              return idx >= 0 ? idx * cellSize + cellSize / 2 : null;
            },
            resolveY: (v) => v * cellSize + cellSize / 2,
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              {data.rowLabel} vs {data.colLabel}
            </div>
            <div>Correlation: {data.value.toFixed(2)}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
