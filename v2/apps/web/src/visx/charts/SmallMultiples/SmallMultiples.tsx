import React, { useMemo } from 'react';
import { AreaClosed, LinePath, Bar } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scalePoint, scaleLinear } from '@visx/scale';
import { AxisBottom, AxisLeft } from '@visx/axis';
import { GridRows } from '@visx/grid';
import { Group } from '@visx/group';
import { extent } from 'd3-array';
import { resolveData, getMonth, getValue } from './SmallMultiples.data';
import type { SmallMultipleDatum } from './SmallMultiples.data';
import { createSmallMultiplesStyles } from './SmallMultiples.styles';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { createSmallMultiplesMotion, cellVariants as __cellVariants_default, pathVariants as __pathVariants_default, pathTransition as __pathTransition_default, areaVariants as __areaVariants_default } from './SmallMultiples.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface SmallMultiplesTooltipData {
  category: string;
  month: string;
  value: number;
}

export function SmallMultiples({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createSmallMultiplesStyles,
    createMotion: createSmallMultiplesMotion,
    styleOverrides,
    motionOverrides,
  });
  const cellVariants = (motionResult?.cellVariants ?? __cellVariants_default) as typeof __cellVariants_default;
  const pathVariants = (motionResult?.pathVariants ?? __pathVariants_default) as typeof __pathVariants_default;
  const pathTransition = (motionResult?.pathTransition ?? __pathTransition_default) as typeof __pathTransition_default;
  const areaVariants = (motionResult?.areaVariants ?? __areaVariants_default) as typeof __areaVariants_default;
  const { smallMultiplesData: __data, categories: resolvedCategories, getDataForCategory } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, grid, line, area, cell, categoryLabel, axisLabel, cellGrid } = mergedStyles;
  const { handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<SmallMultiplesTooltipData>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Cell dimensions
  const cellWidth = (innerWidth - grid.gap * (grid.cols - 1)) / grid.cols;
  const cellHeight = (innerHeight - grid.gap * (grid.rows - 1)) / grid.rows;

  // Padding for axes: extra room on left column and bottom row
  const axisLeftWidth = 22;
  const axisBottomHeight = 12;

  // Shared global y-domain across all categories for fair comparison
  const [globalMin, globalMax] = useMemo(() => {
    const ext = extent(__data, getValue);
    return [0, (ext[1] ?? 150) * 1.05];
  }, [__data]);

  // Shared x-scale (point scale for months)
  const xScale = useMemo(
    () =>
      scalePoint<string>({
        domain: months,
        padding: 0.5,
      }),
    [],
  );

  // Shared y-scale
  const yScale = useMemo(
    () =>
      scaleLinear<number>({
        domain: [globalMin, globalMax],
        nice: true,
      }),
    [globalMin, globalMax],
  );

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {resolvedCategories.map((category, index) => {
            const row = Math.floor(index / grid.cols);
            const col = index % grid.cols;
            const cellX = col * (cellWidth + grid.gap);
            const cellY = row * (cellHeight + grid.gap);

            const isLeftColumn = col === 0;
            const isBottomRow = row === grid.rows - 1;

            // Chart area within cell
            const chartLeft = isLeftColumn ? cell.padding.left + axisLeftWidth : cell.padding.left;
            const chartBottom = isBottomRow ? cell.padding.bottom + axisBottomHeight : cell.padding.bottom;
            const chartWidth = cellWidth - chartLeft - cell.padding.right;
            const chartHeight = cellHeight - cell.padding.top - chartBottom;

            if (chartWidth <= 0 || chartHeight <= 0) return null;

            // Update scale ranges for this cell
            const cellXScale = xScale.copy().range([0, chartWidth]);
            const cellYScale = yScale.copy().range([chartHeight, 0]);

            const categoryData = getDataForCategory(category);
            const clipId = `sm-clip-${uid}-${index}`;

            // Stagger index: left-to-right, top-to-bottom
            const staggerIndex = row * grid.cols + col;

            return (
              <Group key={`cell-${uid}-${category}`} left={cellX} top={cellY}>
                {/* Cell background and border */}
                <rect
                  width={cellWidth}
                  height={cellHeight}
                  fill={cell.background}
                  stroke={cell.border}
                  strokeWidth={cell.borderWidth}
                />

                {/* Category label (top-left of cell) */}
                <text
                  x={chartLeft}
                  y={10}
                  dy="0.35em"
                  fontSize={categoryLabel.fontSize}
                  fontWeight={categoryLabel.fontWeight}
                  fontFamily={categoryLabel.fontFamily}
                  fill={categoryLabel.fill}
                >
                  {category}
                </text>

                {/* Clip path for chart area */}
                <defs>
                  <clipPath id={clipId}>
                    <rect x={0} y={0} width={chartWidth} height={chartHeight} />
                  </clipPath>
                </defs>

                {/* Chart area */}
                <Group left={chartLeft} top={cell.padding.top}>
                  {/* Subtle horizontal grid lines */}
                  <GridRows
                    scale={cellYScale}
                    width={chartWidth}
                    numTicks={3}
                    stroke={cellGrid.stroke}
                    strokeOpacity={cellGrid.strokeOpacity}
                  />

                  {/* Clipped area + line */}
                  <g clipPath={`url(#${clipId})`}>
                    {animate ? (
                      <AreaClosed
                        data={categoryData}
                        x={(d) => cellXScale(getMonth(d)) ?? 0}
                        y={(d) => cellYScale(getValue(d)) ?? 0}
                        yScale={cellYScale}
                        curve={curveMonotoneX}
                      >
                        {({ path }) => {
                          const d = path(categoryData) || '';
                          return (
                            <AnimatedElement
                              animate={animate}
                              element="path"
                              d={d}
                              fill={area.fill}
                              fillOpacity={area.opacity}
                              custom={staggerIndex}
                              variants={areaVariants}
                            />
                          );
                        }}
                      </AreaClosed>
                    ) : (
                      <AreaClosed
                        data={categoryData}
                        x={(d) => cellXScale(getMonth(d)) ?? 0}
                        y={(d) => cellYScale(getValue(d)) ?? 0}
                        yScale={cellYScale}
                        curve={curveMonotoneX}
                        fill={area.fill}
                        fillOpacity={area.opacity}
                      />
                    )}

                    {animate ? (
                      <LinePath
                        data={categoryData}
                        x={(d) => cellXScale(getMonth(d)) ?? 0}
                        y={(d) => cellYScale(getValue(d)) ?? 0}
                        curve={curveMonotoneX}
                      >
                        {({ path }) => {
                          const d = path(categoryData) || '';
                          return (
                            <AnimatedElement
                              animate={animate}
                              element="path"
                              d={d}
                              fill="none"
                              stroke={line.stroke}
                              strokeWidth={line.strokeWidth}
                              variants={pathVariants}
                              transition={pathTransition(staggerIndex)}
                            />
                          );
                        }}
                      </LinePath>
                    ) : (
                      <LinePath
                        data={categoryData}
                        x={(d) => cellXScale(getMonth(d)) ?? 0}
                        y={(d) => cellYScale(getValue(d)) ?? 0}
                        curve={curveMonotoneX}
                        stroke={line.stroke}
                        strokeWidth={line.strokeWidth}
                        fill="none"
                      />
                    )}
                  </g>

                  {/* Baseline */}
                  <line
                    x1={0}
                    y1={chartHeight}
                    x2={chartWidth}
                    y2={chartHeight}
                    stroke={cell.border}
                    strokeWidth={0.5}
                  />

                  {/* Value axis: only left column */}
                  {isLeftColumn && (
                    <AxisLeft
                      scale={cellYScale}
                      numTicks={3}
                      hideAxisLine
                      hideTicks
                      tickFormat={(v) => `${v as number}`}
                      tickLabelProps={{
                        fill: axisLabel.fill,
                        fontSize: axisLabel.fontSize,
                        fontFamily: axisLabel.fontFamily,
                        textAnchor: 'end' as const,
                        dx: '-0.3em',
                        dy: '0.25em',
                      }}
                    />
                  )}

                  {/* Month axis: only bottom row */}
                  {isBottomRow && (
                    <AxisBottom
                      top={chartHeight}
                      scale={cellXScale}
                      hideAxisLine
                      hideTicks
                      tickValues={['Jan', 'Apr', 'Jul', 'Oct']}
                      tickLabelProps={{
                        fill: axisLabel.fill,
                        fontSize: axisLabel.fontSize,
                        fontFamily: axisLabel.fontFamily,
                        textAnchor: 'middle' as const,
                        dy: '0.5em',
                      }}
                    />
                  )}

                  {/* Transparent overlay for mouse events */}
                  <Bar
                    x={0}
                    y={0}
                    width={chartWidth}
                    height={chartHeight}
                    fill="transparent"
                    onMouseMove={(event: React.MouseEvent<SVGRectElement>) => {
                      // Find nearest month
                      const point = (event.nativeEvent as any);
                      const svgRect = (event.currentTarget as SVGRectElement).getBoundingClientRect();
                      const mouseX = event.clientX - svgRect.left;
                      let nearestDatum = categoryData[0];
                      let nearestDist = Infinity;
                      for (const datum of categoryData) {
                        const dx = Math.abs((cellXScale(getMonth(datum)) ?? 0) - mouseX);
                        if (dx < nearestDist) {
                          nearestDist = dx;
                          nearestDatum = datum;
                        }
                      }
                      handleMouseMove(event, index, {
                        category: nearestDatum.category,
                        month: nearestDatum.month,
                        value: nearestDatum.value,
                      });
                    }}
                    onMouseLeave={handleMouseLeave}
                  />
                </Group>
              </Group>
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: () => null,
              resolveY: () => null,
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              {data.category}
            </div>
            <div>
              {data.month}: <strong>${data.value}k</strong>
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
