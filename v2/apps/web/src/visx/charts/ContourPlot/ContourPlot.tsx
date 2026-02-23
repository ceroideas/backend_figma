import React from 'react';
import { scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { densityGrid, maxDensity, getX, getY, resolveData } from './ContourPlot.data';
import { createContourStyles } from './ContourPlot.styles';
import { createContourPlotMotion, contourVariants as __contourVariants_default, dotVariants as __dotVariants_default } from './ContourPlot.motion';
import { withAlpha } from '@core/theme';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface ContourTooltipData {
  x: number;
  y: number;
  density: number;
}

const GRID_SIZE = 30;

export function ContourPlot({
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
    createStyles: createContourStyles,
    createMotion: createContourPlotMotion,
    styleOverrides,
    motionOverrides,
  });
  const contourVariants = (motionResult?.contourVariants ?? __contourVariants_default) as typeof __contourVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;

  const { contourData: __data, xExtent, yExtent } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, densityFills, dot, legend } = mergedStyles;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<ContourTooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const legendHeight = 44;
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom - legendHeight;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({
    domain: xExtent,
    range: [0, innerWidth],
    nice: true,
  });

  const yScale = scaleLinear({
    domain: yExtent,
    range: [innerHeight, 0],
    nice: true,
  });

  // Dimensions for each density grid cell
  const cellW = innerWidth / GRID_SIZE;
  const cellH = innerHeight / GRID_SIZE;

  // Map density to a fill color index (0-4)
  const densityToFillIndex = (density: number): number => {
    if (density <= 0) return -1;
    const ratio = density / maxDensity;
    const idx = Math.floor(ratio * densityFills.length);
    return Math.min(idx, densityFills.length - 1);
  };

  // Reverse stagger: low-density cells get low index (animate first),
  // high-density cells get high index (animate last)
  const maxStagger = GRID_SIZE * 2;
  const densityToStagger = (density: number): number => {
    const ratio = density / maxDensity;
    return Math.round(ratio * maxStagger);
  };

  // Find nearest density for a given data coordinate
  const findNearestDensity = (px: number, py: number): number => {
    let best = 0;
    let bestDist = Infinity;
    for (const cell of densityGrid) {
      const dx = px - cell.x;
      const dy = py - cell.y;
      const dist = dx * dx + dy * dy;
      if (dist < bestDist) {
        bestDist = dist;
        best = cell.density;
      }
    }
    return best;
  };

  // Legend gradient
  const legendBarWidth = Math.min(innerWidth, 200);
  const legendBarHeight = 10;
  const legendX = (innerWidth - legendBarWidth) / 2;
  const legendY = height - legendHeight + 8 - margin.top;

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width}
        height={height}
        margin={margin}
        xScale={xScale}
        yScale={yScale}
        axis={axis}
        grid={grid}
        useSmartAxis
        showGridColumns
        numTicksX={5}
        onLabelTooltip={onLabelTooltip}
      >
          <defs>
            <linearGradient
              id={`contour-legend-gradient-${uid}`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor={withAlpha(tokens.colors.series.blue, 0.05)} />
              <stop offset="100%" stopColor={withAlpha(tokens.colors.series.blue, 0.70)} />
            </linearGradient>
          </defs>

          {/* Density grid cells */}
          {densityGrid.map((cell, i) => {
            const fillIdx = densityToFillIndex(cell.density);
            if (fillIdx < 0) return null;
            const col = i % GRID_SIZE;
            const row = Math.floor(i / GRID_SIZE);
            const cx = (col / GRID_SIZE) * innerWidth;
            const cy = innerHeight - ((row + 1) / GRID_SIZE) * innerHeight;
            const stagger = densityToStagger(cell.density);

            return (
              <AnimatedElement
                key={`density-${uid}-${i}`}
                animate={animate}
                element="rect"
                x={cx}
                y={cy}
                width={Math.max(0, cellW + 0.5)}
                height={Math.max(0, cellH + 0.5)}
                fill={densityFills[fillIdx]}
                variants={contourVariants}
                custom={stagger}
              />
            );
          })}

          {/* Scatter dot overlay */}
          {__data.map((d, i) => {
            const cx = xScale(getX(d)) ?? 0;
            const cy = yScale(getY(d)) ?? 0;

            return (
              <AnimatedElement
                key={`dot-${uid}-${i}`}
                animate={animate}
                element="circle"
                cx={cx}
                cy={cy}
                r={dot.radius}
                fill={dot.color}
                fillOpacity={dot.opacity}
                variants={dotVariants}
                custom={i}
                style={{ cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                  handleMouseMove(e, i, {
                    x: Math.round(getX(d) * 100) / 100,
                    y: Math.round(getY(d) * 100) / 100,
                    density: Math.round(findNearestDensity(getX(d), getY(d)) * 100) / 100,
                  })
                }
                onMouseLeave={handleMouseLeave}
              />
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => xScale(v as number) ?? null,
              resolveY: (v) => yScale(v as number) ?? null,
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
          <Group>
            <rect
              x={legendX}
              y={legendY}
              width={legendBarWidth}
              height={legendBarHeight}
              rx={4}
              fill={`url(#contour-legend-gradient-${uid})`}
            />
            <text
              x={legendX}
              y={legendY + legendBarHeight + 14}
              textAnchor="start"
              fill={legend.labelColor}
              fontSize={legend.fontSize}
              fontFamily={legend.fontFamily}
            >
              Low density
            </text>
            <text
              x={legendX + legendBarWidth}
              y={legendY + legendBarHeight + 14}
              textAnchor="end"
              fill={legend.labelColor}
              fontSize={legend.fontSize}
              fontFamily={legend.fontFamily}
            >
              High density
            </text>
          </Group>
      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div><strong>X:</strong> {data.x}</div>
            <div><strong>Y:</strong> {data.y}</div>
            <div><strong>Density:</strong> {data.density}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
