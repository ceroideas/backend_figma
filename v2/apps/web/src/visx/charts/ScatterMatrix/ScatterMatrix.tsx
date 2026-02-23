import React, { useState } from 'react';
import { scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData, getValue, dimensionLabels } from './ScatterMatrix.data';
import type { DimensionKey, ScatterMatrixDatum } from './ScatterMatrix.data';
import { createScatterMatrixStyles } from './ScatterMatrix.styles';
import { createScatterMatrixMotion, dotVariants as __dotVariants_default } from './ScatterMatrix.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface ScatterMatrixTooltipData {
  mpg: number;
  horsepower: number;
  weight: number;
  acceleration: number;
}

export function ScatterMatrix({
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
  const { mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createScatterMatrixStyles,
    createMotion: createScatterMatrixMotion,
    styleOverrides,
    motionOverrides,
  });
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;

  const { scatterMatrixData: __data, dimensions, getDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const N = dimensions.length;
  const { margin, dot, cell, diagonal, axisLabel } = mergedStyles;

  const [hoveredDot, setHoveredDot] = useState<{
    row: number;
    col: number;
    idx: number;
  } | null>(null);

  const { handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<ScatterMatrixTooltipData, string>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const cellSize = Math.min(innerWidth, innerHeight) / N;

  // Pre-compute scales for each dimension
  const scales = dimensions.reduce(
    (acc, dim) => {
      const domain = getDomain(dim);
      acc[dim] = scaleLinear<number>({
        domain,
        range: [0, cellSize],
        nice: true,
      });
      return acc;
    },
    {} as Record<DimensionKey, ReturnType<typeof scaleLinear<number>>>,
  );

  const onDotMove = (
    event: React.MouseEvent<SVGElement>,
    d: ScatterMatrixDatum,
    rowIdx: number,
    colIdx: number,
    idx: number,
  ) => {
    setHoveredDot({ row: rowIdx, col: colIdx, idx });
    const key = `${rowIdx}-${colIdx}-${idx}`;
    handleMouseMove(event, key, {
      mpg: d.mpg,
      horsepower: d.horsepower,
      weight: d.weight,
      acceleration: d.acceleration,
    });
  };

  const onDotLeave = () => {
    setHoveredDot(null);
    handleMouseLeave();
  };

  // Tick helper: generate ~3 nice ticks for axis labels
  const getTicks = (dim: DimensionKey) => {
    const scale = scales[dim];
    return scale.ticks(3);
  };

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {dimensions.map((rowDim, rowIdx) =>
            dimensions.map((colDim, colIdx) => {
              const cellX = colIdx * cellSize;
              const cellY = rowIdx * cellSize;
              const isDiagonal = rowIdx === colIdx;
              const cellIndex = rowIdx * N + colIdx;

              return (
                <Group
                  key={`cell-${uid}-${rowIdx}-${colIdx}`}
                  left={cellX}
                  top={cellY}
                >
                  {/* Cell border */}
                  <rect
                    x={0}
                    y={0}
                    width={cellSize}
                    height={cellSize}
                    fill={isDiagonal ? diagonal.background : 'transparent'}
                    stroke={cell.borderColor}
                    strokeWidth={cell.borderWidth}
                  />

                  {isDiagonal ? (
                    /* Diagonal: show variable name */
                    <text
                      x={cellSize / 2}
                      y={cellSize / 2}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={diagonal.textColor}
                      fontSize={diagonal.fontSize}
                      fontWeight={diagonal.fontWeight}
                      fontFamily={diagonal.fontFamily}
                    >
                      {dimensionLabels[rowDim]}
                    </text>
                  ) : (
                    /* Off-diagonal: scatter plot */
                    __data.map((d, i) => {
                      const xScale = scales[colDim];
                      const yScale = scales[rowDim];
                      const cx = xScale(getValue(d, colDim)) ?? 0;
                      const cy = cellSize - (yScale(getValue(d, rowDim)) ?? 0);
                      const isHovered =
                        hoveredDot !== null &&
                        hoveredDot.row === rowIdx &&
                        hoveredDot.col === colIdx &&
                        hoveredDot.idx === i;
                      const r = isHovered ? dot.hoverRadius : dot.radius;
                      const opacity = isHovered ? dot.hoverOpacity : dot.opacity;
                      const encoded = cellIndex * 1000 + i;

                      return (
                        <AnimatedElement
                          key={`dot-${uid}-${rowIdx}-${colIdx}-${i}`}
                          animate={animate}
                          element="circle"
                          cx={cx}
                          cy={cy}
                          r={r}
                          fill={dot.color}
                          fillOpacity={opacity}
                          variants={dotVariants}
                          custom={encoded}
                          style={{ cursor: 'pointer' }}
                          onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                            onDotMove(e, d, rowIdx, colIdx, i)
                          }
                          onMouseLeave={onDotLeave}
                        />
                      );
                    })
                  )}
                </Group>
              );
            }),
          )}

          {/* Shared x-axis labels at bottom */}
          {dimensions.map((dim, colIdx) => {
            const cellX = colIdx * cellSize;
            const ticks = getTicks(dim);
            return ticks.map((tick) => {
              const x = cellX + (scales[dim](tick) ?? 0);
              return (
                <text
                  key={`x-tick-${uid}-${colIdx}-${tick}`}
                  x={x}
                  y={N * cellSize + 12}
                  textAnchor="middle"
                  fill={axisLabel.color}
                  fontSize={axisLabel.fontSize}
                  fontFamily={axisLabel.fontFamily}
                >
                  {tick}
                </text>
              );
            });
          })}

          {/* Shared y-axis labels at left */}
          {dimensions.map((dim, rowIdx) => {
            const cellY = rowIdx * cellSize;
            const ticks = getTicks(dim);
            return ticks.map((tick) => {
              const y = cellY + cellSize - (scales[dim](tick) ?? 0);
              return (
                <text
                  key={`y-tick-${uid}-${rowIdx}-${tick}`}
                  x={-6}
                  y={y}
                  textAnchor="end"
                  dominantBaseline="middle"
                  fill={axisLabel.color}
                  fontSize={axisLabel.fontSize}
                  fontFamily={axisLabel.fontFamily}
                >
                  {tick}
                </text>
              );
            });
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth: N * cellSize,
              innerHeight: N * cellSize,
              resolveX: (v) => {
                const num = typeof v === 'number' ? v : parseFloat(String(v));
                return isNaN(num) ? null : num;
              },
              resolveY: (v) => {
                const num = typeof v === 'number' ? v : parseFloat(String(v));
                return isNaN(num) ? null : num;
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
            <div><strong>MPG:</strong> {data.mpg}</div>
            <div><strong>Horsepower:</strong> {data.horsepower}</div>
            <div><strong>Weight:</strong> {data.weight} lb</div>
            <div><strong>Accel:</strong> {data.acceleration}s</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
