import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, MatrixFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { resolveData } from './Heatmap.data';
import { createHeatmapStyles } from './Heatmap.styles';
import { createHeatmapMotion, cellVariants as __cellVariants_default } from './Heatmap.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface HeatmapTooltipData {
  row: string;
  col: string;
  value: number;
}

export function Heatmap({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createHeatmapStyles,
    createMotion: createHeatmapMotion,
    styleOverrides,
    motionOverrides,
  });
  const cellVariants = (motionResult?.cellVariants ?? __cellVariants_default) as typeof __cellVariants_default;
  const { heatmapData, rows: __data, cols, maxValue } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, colorRange, cellRadius, cellPadding, rowLabel, colLabel } =
    mergedStyles;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<HeatmapTooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const legendHeight = 40;
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom - legendHeight;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand<string>({
    domain: cols,
    range: [0, innerWidth],
    padding: 0.05,
  });

  const yScale = scaleBand<string>({
    domain: __data,
    range: [0, innerHeight],
    padding: 0.05,
  });

  const colorScale = scaleLinear<string>({
    domain: [0, maxValue],
    range: colorRange,
  });

  const cellWidth = xScale.bandwidth() - cellPadding;
  const cellHeight = yScale.bandwidth() - cellPadding;

  // Legend gradient dimensions (relative to Group origin)
  const legendBarWidth = Math.min(innerWidth, 200);
  const legendBarHeight = 10;
  const legendX = (innerWidth - legendBarWidth) / 2;
  const legendY = innerHeight + 28;

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <MatrixFrame
        width={width}
        height={height}
        margin={margin}
        rowScale={yScale}
        colScale={xScale}
        useSmartAxis
        onLabelTooltip={onLabelTooltip}
        smartAxisLeftProps={{
          tickLabelProps: {
            fill: rowLabel.fill,
            fontSize: rowLabel.fontSize,
            fontFamily: rowLabel.fontFamily,
            fontWeight: rowLabel.fontWeight,
            textAnchor: 'end' as const,
            dx: '-0.5em',
            dy: '0.25em',
          },
        }}
        smartAxisBottomProps={{
          tickLabelProps: {
            fill: colLabel.fill,
            fontSize: colLabel.fontSize,
            fontFamily: colLabel.fontFamily,
            fontWeight: colLabel.fontWeight,
            textAnchor: 'middle' as const,
            dy: '0.75em',
          },
        }}
      >
        <defs>
          <linearGradient id={`heatmap-legend-gradient-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={colorRange[0]} />
            <stop offset="100%" stopColor={colorRange[1]} />
          </linearGradient>
        </defs>

        {/* Heatmap cells */}
        {heatmapData.map((d) => {
          const x = (xScale(d.col) ?? 0) + cellPadding / 2;
          const y = (yScale(d.row) ?? 0) + cellPadding / 2;
          const fill = colorScale(d.value) as string;
          const staggerIndex = d.rowIndex * cols.length + d.colIndex;
          const isHovered = hoveredIndex === staggerIndex;

          return (
            <AnimatedElement
              key={`cell-${uid}-${d.rowIndex}-${d.colIndex}`}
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
                handleMouseMove(e, staggerIndex, { row: d.row, col: d.col, value: d.value })
              }
              onMouseLeave={handleMouseLeave}
            />
          );
        })}

        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'matrix',
            innerWidth,
            innerHeight,
            resolveX: (v) => {
              if (typeof v === 'string') {
                const bx = xScale(v);
                return bx != null ? bx + xScale.bandwidth() / 2 : null;
              }
              return null;
            },
            resolveY: (v) => {
              return v * innerHeight;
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

        {/* Color scale legend */}
        <g>
          <rect
            x={legendX}
            y={legendY}
            width={legendBarWidth}
            height={legendBarHeight}
            rx={4}
            fill={`url(#heatmap-legend-gradient-${uid})`}
          />
          <text
            x={legendX}
            y={legendY + legendBarHeight + 14}
            textAnchor="start"
            fill={colLabel.fill}
            fontSize={11}
            fontFamily={colLabel.fontFamily}
          >
            0
          </text>
          <text
            x={legendX + legendBarWidth}
            y={legendY + legendBarHeight + 14}
            textAnchor="end"
            fill={colLabel.fill}
            fontSize={11}
            fontFamily={colLabel.fontFamily}
          >
            {maxValue}
          </text>
        </g>
      </MatrixFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div><strong>Row:</strong> {data.row}</div>
            <div><strong>Column:</strong> {data.col}</div>
            <div><strong>Value:</strong> {data.value}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
