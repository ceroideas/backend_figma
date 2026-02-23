import React from 'react';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { resolveData } from './WaffleChart.data';
import { createWaffleStyles } from './WaffleChart.styles';
import { createWaffleChartMotion, cellVariants as __cellVariants_default } from './WaffleChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface WaffleTooltipData {
  category: string;
  percentage: number;
}

export function WaffleChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createWaffleStyles,
    createMotion: createWaffleChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const cellVariants = (motionResult?.cellVariants ?? __cellVariants_default) as typeof __cellVariants_default;

  const { waffleData: __data, gridCells } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, cellGap, cellBorderRadius, legendLabel } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<WaffleTooltipData, string>();

  // Series toggle for multi-category support
  const categoryKeys = React.useMemo(() => __data.map(d => d.label), [__data]);
  const { isVisible, toggleSeries, hiddenSeries } = useSeriesToggle(categoryKeys);

  // Legend layout
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Compute cell size so the 10x10 grid fits the available area
  const gridSize = Math.min(innerWidth, innerHeight);
  const cellSize = (gridSize - cellGap * 9) / 10;

  // Offset to centre the grid within the available space
  const gridTotalWidth = cellSize * 10 + cellGap * 9;
  const gridTotalHeight = cellSize * 10 + cellGap * 9;
  const offsetX = margin.left + (innerWidth - gridTotalWidth) / 2;
  const offsetY = margin.top + (innerHeight - gridTotalHeight) / 2;

  // Build a lookup for percentage by category name
  const percentageLookup: Record<string, number> = {};
  for (const d of __data) {
    percentageLookup[d.label] = d.value;
  }

  // Color lookup for legend
  const colorLookup: Record<string, string> = {};
  for (let i = 0; i < __data.length; i++) {
    colorLookup[__data[i].label] = mergedStyles.categoryColors[i % mergedStyles.categoryColors.length];
  }

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
        <svg width={chartWidth} height={chartHeight} style={{ overflow: 'visible' }}>
          <Group left={offsetX} top={offsetY}>
            {gridCells.map((cell) => {
              const x = cell.col * (cellSize + cellGap);
              const y = cell.row * (cellSize + cellGap);
              // Diagonal wave index: bottom-left (row 9, col 0) = 0, top-right (row 0, col 9) = 18
              const diagonalIndex = (9 - cell.row) + cell.col;
              const categoryHidden = !isVisible(cell.category);

              return (
                <AnimatedElement
                  key={`cell-${uid}-${cell.row}-${cell.col}`}
                  animate={animate}
                  element="rect"
                  x={x}
                  y={y}
                  width={Math.max(0, cellSize)}
                  height={Math.max(0, cellSize)}
                  rx={cellBorderRadius}
                  fill={categoryHidden ? mergedStyles.emptyCellColor : (colorLookup[cell.category] ?? cell.color)}
                  opacity={categoryHidden ? 0.3 : (hoveredKey === `${cell.row}-${cell.col}` ? 1 : 0.9)}
                  variants={cellVariants}
                  custom={diagonalIndex}
                  style={{ cursor: 'pointer', transformOrigin: `${x + cellSize / 2}px ${y + cellSize / 2}px` }}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, `${cell.row}-${cell.col}` as any, { category: cell.category, percentage: percentageLookup[cell.category] })
                  }
                  onMouseLeave={handleMouseLeave}
                />
              );
            })}
          </Group>

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                if (typeof v === 'number') {
                  const col = Math.floor(v);
                  return offsetX + col * (cellSize + cellGap) + cellSize / 2 - margin.left;
                }
                return null;
              },
              resolveY: (v) => {
                if (typeof v === 'number') {
                  const row = Math.floor(v);
                  return offsetY + row * (cellSize + cellGap) + cellSize / 2 - margin.top;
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
        </svg>

        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.category}</div>
              <div>{data.percentage}% of total</div>
            </>
          )}
        </ChartTooltip>
      </div>

      <InteractiveLegend
        items={__data.map((d, i) => ({
          key: d.label,
          label: `${d.label} (${d.value}%)`,
          color: mergedStyles.categoryColors[i % mergedStyles.categoryColors.length],
        }))}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="square"
        position="right"
      />
    </div>
  );
}
