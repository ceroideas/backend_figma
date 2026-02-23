import React from 'react';
import { scaleLinear } from '@visx/scale';
import { Line } from '@visx/shape';
import { Text } from '@visx/text';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { resolveData, getName, getCategory, getDimensionValue, dimensions as defaultDimensions, dimensionLabels as defaultDimensionLabels } from './ParallelCoordinates.data';
import type { ParallelDatum, DimensionKey } from './ParallelCoordinates.data';
import { createParallelStyles } from './ParallelCoordinates.styles';
import { createParallelCoordinatesMotion, pathVariants as __pathVariants_default, pathTransition as __pathTransition_default } from './ParallelCoordinates.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface TooltipData {
  datum: ParallelDatum;
}

const CATEGORY_KEYS = ['A', 'B', 'C'] as const;

export function ParallelCoordinates({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createParallelStyles,
    createMotion: createParallelCoordinatesMotion,
    styleOverrides,
    motionOverrides,
  });
  const pathVariants = (motionResult?.pathVariants ?? __pathVariants_default) as typeof __pathVariants_default;
  const pathTransition = (motionResult?.pathTransition ?? __pathTransition_default) as typeof __pathTransition_default;

  const { parallelData: __data, dimensions, dimensionLabels, valueDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, tick, line: lineStyle } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData, string>();

  const categoryKeys = React.useMemo(() => {
    const cats = new Set(__data.map(d => getCategory(d)));
    return CATEGORY_KEYS.filter(k => cats.has(k));
  }, [__data]);

  const { hiddenSeries, toggleSeries, isVisible } = useSeriesToggle(categoryKeys as unknown as string[]);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'bottom' });

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const visibleData = __data.filter(d => isVisible(getCategory(d)));

  // Calculate axis positions - evenly spaced across width
  const axisSpacing = innerWidth / (dimensions.length - 1);
  const axisPositions = dimensions.map((_: DimensionKey, i: number) => i * axisSpacing);

  // Create a scale for each dimension
  const yScale = scaleLinear({
    domain: valueDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  // Dummy xScale for CartesianFrame (parallel coords uses custom axis layout)
  const xScale = scaleLinear({
    domain: [0, innerWidth],
    range: [0, innerWidth],
  });

  // No-op grid/axis for CartesianFrame (this chart draws its own axes)
  const frameGrid = { stroke: 'transparent', strokeOpacity: 0, strokeDasharray: '' };
  const frameAxis = {
    stroke: 'transparent', tickStroke: 'transparent', tickLength: 0,
    tickLabelColor: 'transparent', tickLabelFontSize: 0, tickLabelFontFamily: '',
    baselineStroke: 'transparent', baselineWidth: 0,
  };

  // Generate path for each item
  const getPathData = (datum: ParallelDatum): string => {
    const points = dimensions.map((dim: DimensionKey, i: number) => {
      const x = axisPositions[i];
      const y = yScale(getDimensionValue(datum, dim));
      return `${i === 0 ? 'M' : 'L'} ${x},${y}`;
    });
    return points.join(' ');
  };

  // Generate tick values for axes
  const tickValues = [0, 25, 50, 75, 100];

  const legendItems = categoryKeys.map(k => ({
    key: k,
    label: mergedStyles.categories[k as 'A' | 'B' | 'C']?.label ?? k,
    color: mergedStyles.categories[k as 'A' | 'B' | 'C']?.color ?? tokens.colors.series.blue,
  }));

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
        <CartesianFrame
          width={chartWidth}
          height={chartHeight}
          margin={margin}
          xScale={xScale}
          yScale={yScale}
          axis={frameAxis}
          grid={frameGrid}
          baseline={false}
          hideAxisLine
          hideTicks
        >
            {/* Axes */}
            {dimensions.map((dim: DimensionKey, i: number) => {
              const x = axisPositions[i];
              return (
                <g key={`axis-${dim}`}>
                  {/* Axis line */}
                  <Line
                    from={{ x, y: 0 }}
                    to={{ x, y: innerHeight }}
                    stroke={axis.stroke}
                    strokeWidth={axis.strokeWidth}
                  />

                  {/* Tick marks */}
                  {tickValues.map((tickValue) => {
                    const y = yScale(tickValue);
                    return (
                      <g key={`tick-${dim}-${tickValue}`}>
                        <Line
                          from={{ x: x - tick.length / 2, y }}
                          to={{ x: x + tick.length / 2, y }}
                          stroke={tick.stroke}
                          strokeWidth={tick.strokeWidth}
                        />
                        <text
                          x={x}
                          y={y}
                          dx={12}
                          dy="0.32em"
                          fontSize={axis.tickLabelFontSize}
                          fontFamily={axis.tickLabelFontFamily}
                          fill={axis.tickLabelColor}
                          textAnchor="start"
                        >
                          {tickValue}
                        </text>
                      </g>
                    );
                  })}

                  {/* Axis label at top */}
                  <Text
                    x={x}
                    y={-axis.labelOffset}
                    fontSize={axis.labelFontSize}
                    fontFamily={axis.labelFontFamily}
                    fill={axis.labelColor}
                    textAnchor="middle"
                    fontWeight={600}
                  >
                    {dimensionLabels[dim]}
                  </Text>
                </g>
              );
            })}

            {/* Parallel lines */}
            {visibleData.map((datum, itemIndex) => {
              const pathData = getPathData(datum);
              const category = getCategory(datum);
              const color = mergedStyles.categories[category]?.color ?? tokens.colors.series.blue;
              const name = getName(datum);
              const isHovered = hoveredKey === name;
              const opacity = hoveredKey === null ? lineStyle.opacity : isHovered ? lineStyle.hoverOpacity : 0.15;
              const strokeWidth = isHovered ? lineStyle.hoverStrokeWidth : lineStyle.strokeWidth;

              return (
                <AnimatedElement
                  key={`line-${uid}-${name}`}
                  animate={animate}
                  element="path"
                  d={pathData}
                  fill="none"
                  stroke={color}
                  strokeWidth={strokeWidth}
                  opacity={opacity}
                  variants={pathVariants}
                  transition={pathTransition(itemIndex)}
                  style={{ cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                    handleMouseMove(e, name, { datum })
                  }
                  onMouseLeave={handleMouseLeave}
                />
              );
            })}

            {/* Annotations */}
            {annotations && annotations.length > 0 && (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'pixel',
                innerWidth,
                innerHeight,
                resolveX: (v) => typeof v === 'number' ? v * innerWidth : null,
                resolveY: (v) => v * innerHeight,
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
        </CartesianFrame>

        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                {getName(data.datum)}
              </div>
              <div style={{ marginBottom: 4, fontSize: 11, color: tokens.colors.textMuted }}>
                {mergedStyles.categories[getCategory(data.datum)]?.label ?? getCategory(data.datum)}
              </div>
              {dimensions.map((dim: DimensionKey) => (
                <div key={dim} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginTop: 2 }}>
                  <span style={{ color: tokens.colors.textSecondary }}>{dimensionLabels[dim]}</span>
                  <strong>{getDimensionValue(data.datum, dim)}</strong>
                </div>
              ))}
            </>
          )}
        </ChartTooltip>
      </div>

      <InteractiveLegend
        items={legendItems}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="line"
        position="bottom"
      />
    </div>
  );
}
