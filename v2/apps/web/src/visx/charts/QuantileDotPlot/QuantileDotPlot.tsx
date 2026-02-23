import React from 'react';
import { Group } from '@visx/group';
import { useChartSetup, useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, AnnotationLayer } from '@core/components';
import { resolveData } from './QuantileDotPlot.data';
import type { ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { createQuantileDotStyles } from './QuantileDotPlot.styles';
import { createQuantileDotMotion, dotVariants as __dotVariants_default } from './QuantileDotPlot.motion';
import type { ChartProps } from '@core/types';

interface QDTooltipData {
  scenario: string;
  probability: number;
}

export function QuantileDotPlot({
  width, height, animate = true,
  annotations, editorActive, selectedAnnotationId, onAnnotationSelect,
  styleOverrides, motionOverrides, externalData,
}: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createQuantileDotStyles,
    createMotion: createQuantileDotMotion,
    styleOverrides,
    motionOverrides,
  });
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;

  const __ds = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<QDTooltipData>();

  const { margin, filledColor, emptyColor, emptyOpacity, dotGap, scenarioGap, title: titleStyle, probability: probStyle, subtitle: subtitleStyle } = mergedStyles;

  const scenarioCount = __ds.data.length;
  const labelHeight = 32;
  const probTextHeight = 40;
  const subtitleHeight = 20;
  const headerHeight = labelHeight;
  const footerHeight = probTextHeight + subtitleHeight;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const availableGridHeight = innerHeight - headerHeight - footerHeight;
  const totalGaps = scenarioCount > 1 ? (scenarioCount - 1) * scenarioGap : 0;
  const gridAreaWidth = (innerWidth - totalGaps) / scenarioCount;
  const gridSize = Math.min(gridAreaWidth, availableGridHeight);
  const cellSize = (gridSize - dotGap * 9) / 10;
  const dotRadius = cellSize / 2;

  if (cellSize <= 0) return null;

  const gridTotalSize = cellSize * 10 + dotGap * 9;
  const scenarioBlockWidth = gridAreaWidth;

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        {__ds.data.map((scenario, si) => {
          const blockX = margin.left + si * (scenarioBlockWidth + scenarioGap);
          const gridOffsetX = blockX + (scenarioBlockWidth - gridTotalSize) / 2;
          const gridOffsetY = margin.top + headerHeight + (availableGridHeight - gridTotalSize) / 2;
          const grid = __ds.grids[si];

          return (
            <Group key={`scenario-${uid}-${si}`}>
              {/* Scenario title */}
              <text
                x={blockX + scenarioBlockWidth / 2}
                y={margin.top + headerHeight / 2}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={titleStyle.fontSize}
                fontFamily={titleStyle.fontFamily}
                fontWeight={titleStyle.fontWeight}
                fill={titleStyle.fill}
              >
                {scenario.label}
              </text>

              {/* Dot grid */}
              <Group left={gridOffsetX} top={gridOffsetY}>
                {grid.map((cell) => {
                  const cx = cell.col * (cellSize + dotGap) + dotRadius;
                  const cy = cell.row * (cellSize + dotGap) + dotRadius;
                  const globalIdx = si * 100 + cell.index;

                  return (
                    <AnimatedElement
                      key={`qd-${uid}-${si}-${cell.index}`}
                      animate={animate}
                      element="circle"
                      cx={cx}
                      cy={cy}
                      r={dotRadius}
                      fill={cell.filled ? filledColor : emptyColor}
                      fillOpacity={cell.filled ? 1 : emptyOpacity}
                      variants={dotVariants}
                      custom={cell.index}
                      style={{ cursor: 'pointer' }}
                      onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                        handleMouseMove(e, globalIdx, { scenario: scenario.label, probability: scenario.probability })
                      }
                      onMouseLeave={handleMouseLeave}
                    />
                  );
                })}

                {/* Annotations per scenario grid */}
                {annotations && annotations.length > 0 && (() => {
                  const resolver: CoordinateResolver = {
                    coordSystem: 'cartesian',
                    innerWidth: gridTotalSize,
                    innerHeight: gridTotalSize,
                    resolveX: (v) => {
                      if (typeof v === 'number') {
                        const col = v % 10;
                        return col * (cellSize + dotGap) + dotRadius;
                      }
                      return null;
                    },
                    resolveY: (v) => {
                      if (typeof v === 'number') {
                        const row = Math.floor(v / 10);
                        return row * (cellSize + dotGap) + dotRadius;
                      }
                      return null;
                    },
                  };
                  return (
                    <AnnotationLayer
                      annotations={annotations} resolver={resolver}
                      animate={animate} editorActive={editorActive}
                      selectedId={selectedAnnotationId} onSelect={onAnnotationSelect}
                    />
                  );
                })()}
              </Group>

              {/* Probability text */}
              <text
                x={blockX + scenarioBlockWidth / 2}
                y={gridOffsetY + gridTotalSize + probTextHeight / 2 + 8}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={probStyle.fontSize}
                fontFamily={probStyle.fontFamily}
                fontWeight={probStyle.fontWeight}
                fill={probStyle.fill}
              >
                {Math.round(scenario.probability)}%
              </text>

              {/* Subtitle */}
              <text
                x={blockX + scenarioBlockWidth / 2}
                y={gridOffsetY + gridTotalSize + probTextHeight + subtitleHeight / 2 + 4}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={subtitleStyle.fontSize}
                fontFamily={subtitleStyle.fontFamily}
                fontWeight={subtitleStyle.fontWeight}
                fill={subtitleStyle.fill}
              >
                {scenario.subtitle || `${Math.round(scenario.probability)} out of 100`}
              </text>
            </Group>
          );
        })}
      </svg>

      <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.scenario}</div>
            <div>{data.probability}% probability</div>
            <div style={{ fontSize: 11, color: tokens.colors.textMuted }}>
              {Math.round(data.probability)} out of 100
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
