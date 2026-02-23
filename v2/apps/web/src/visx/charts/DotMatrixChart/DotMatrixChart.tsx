import React from 'react';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData } from './DotMatrixChart.data';
import { createDotMatrixStyles } from './DotMatrixChart.styles';
import { createDotMatrixChartMotion, dotVariants as __dotVariants_default } from './DotMatrixChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface DotMatrixTooltipData {
  category: string;
  count: number;
}

export function DotMatrixChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createDotMatrixStyles,
    createMotion: createDotMatrixChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const { dotMatrixData: __data, gridCells, countLookup } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<DotMatrixTooltipData>();
  const { margin, dotGap, grid, hoverScale, titleLabel, legendLabel, categoryColors } = mergedStyles;

  // Build theme-aware color lookup
  const colorMap = React.useMemo(() => {
    const map: Record<string, string> = {};
    __data.forEach((d, i) => {
      map[d.label] = (categoryColors as readonly string[])[i % (categoryColors as readonly string[]).length] ?? d.color;
    });
    return map;
  }, [__data, categoryColors]);

  const titleHeight = 28;
  const legendHeight = 44;
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom - titleHeight - legendHeight;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Compute dot radius so the 10x10 grid fits the available area
  const gridSize = Math.min(innerWidth, innerHeight);
  const cellSize = (gridSize - dotGap * (grid.cols - 1)) / grid.cols;
  const dotRadius = cellSize / 2;

  // Centre the grid within available space
  const gridTotalWidth = cellSize * grid.cols + dotGap * (grid.cols - 1);
  const gridTotalHeight = cellSize * grid.rows + dotGap * (grid.rows - 1);
  const offsetX = margin.left + (innerWidth - gridTotalWidth) / 2;
  const offsetY = margin.top + titleHeight + (innerHeight - gridTotalHeight) / 2;

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        {/* Title */}
        <text
          x={width / 2}
          y={margin.top + titleHeight / 2}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={titleLabel.fontSize}
          fontFamily={titleLabel.fontFamily}
          fontWeight={titleLabel.fontWeight}
          fill={titleLabel.fill}
        >
          Out of 100 patients...
        </text>

        {/* Dot grid */}
        <Group left={offsetX} top={offsetY}>
          {gridCells.map((cell) => {
            const cx = cell.col * (cellSize + dotGap) + dotRadius;
            const cy = cell.row * (cellSize + dotGap) + dotRadius;
            const isHovered = hoveredIndex === cell.index;

            return (
              <AnimatedElement
                key={`dot-${uid}-${cell.index}`}
                animate={animate}
                element="circle"
                cx={cx}
                cy={cy}
                r={isHovered ? dotRadius * hoverScale : dotRadius}
                fill={colorMap[cell.category] ?? cell.color}
                variants={dotVariants}
                custom={cell.index}
                style={{
                  cursor: 'pointer',
                  transformOrigin: `${cx}px ${cy}px`,
                  transition: 'r 0.15s ease',
                }}
                onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                  handleMouseMove(e, cell.index, { category: cell.category, count: countLookup[cell.category] })
                }
                onMouseLeave={handleMouseLeave}
              />
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth: gridTotalWidth,
              innerHeight: gridTotalHeight,
              resolveX: (v) => {
                if (typeof v === 'number') {
                  const col = v % grid.cols;
                  return col * (cellSize + dotGap) + dotRadius;
                }
                return null;
              },
              resolveY: (v) => {
                if (typeof v === 'number') {
                  const row = Math.floor(v / grid.cols);
                  return row * (cellSize + dotGap) + dotRadius;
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

        {/* Legend */}
        <Group top={height - legendHeight + 8} left={width / 2}>
          {__data.map((d, i) => {
            const legendItemWidth = Math.min(140, innerWidth / __data.length);
            const totalLegendWidth = __data.length * legendItemWidth;
            const startX = -totalLegendWidth / 2;
            const x = startX + i * legendItemWidth;

            return (
              <g key={`legend-${uid}-${i}`} transform={`translate(${x}, 0)`}>
                <circle cx={5} cy={5} r={5} fill={colorMap[d.label] ?? d.color} />
                <text
                  x={14}
                  y={9}
                  fontSize={legendLabel.fontSize}
                  fontFamily={legendLabel.fontFamily}
                  fontWeight={legendLabel.fontWeight}
                  fill={legendLabel.fill}
                >
                  {d.label} ({d.count}%)
                </text>
              </g>
            );
          })}
        </Group>
      </svg>

      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.category}</div>
            <div>{data.count} out of 100 patients ({data.count}%)</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
