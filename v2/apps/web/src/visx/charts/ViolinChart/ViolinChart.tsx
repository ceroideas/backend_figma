import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { area, curveBasis } from 'd3-shape';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import {
  getCategory,
  getValues,
  computeKDE,
  getStats,
  resolveData,
} from './ViolinChart.data';
import { createViolinStyles } from './ViolinChart.styles';
import { createViolinChartMotion, violinVariants as __violinVariants_default } from './ViolinChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface ViolinTooltipData {
  category: string;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
}

export function ViolinChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createViolinStyles,
    createMotion: createViolinChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const violinVariants = (motionResult?.violinVariants ?? __violinVariants_default) as typeof __violinVariants_default;
  const { violinData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, violin, median, quartile } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<ViolinTooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Scales
  const categories = __data.map(getCategory);

  const xScale = scaleBand({
    domain: categories,
    range: [0, innerWidth],
    padding: 0.2,
  });

  const allValues = __data.flatMap(getValues);
  const globalMin = Math.min(...allValues);
  const globalMax = Math.max(...allValues);

  const yScale = scaleLinear({
    domain: [Math.floor(globalMin / 10) * 10, Math.ceil(globalMax / 10) * 10],
    range: [innerHeight, 0],
    nice: true,
  });

  const bandWidth = xScale.bandwidth();

  // Compute KDE for each category and find max density for normalization
  const kdeData = __data.map((d) => {
    const vals = getValues(d);
    const kde = computeKDE(vals, 8, 50);
    return { category: getCategory(d), kde, stats: getStats(vals) };
  });

  const maxDensity = Math.max(
    ...kdeData.flatMap((d) => d.kde.map((p) => p.density)),
  );

  // Build mirrored violin path for each category
  const violinPaths = kdeData.map((d) => {
    const halfWidth = bandWidth / 2;

    const areaGenerator = area<{ x: number; density: number }>()
      .x0((p) => -((p.density / maxDensity) * halfWidth))
      .x1((p) => (p.density / maxDensity) * halfWidth)
      .y((p) => yScale(p.x))
      .curve(curveBasis);

    const pathD = areaGenerator(d.kde) || '';

    return { ...d, pathD };
  });

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width} height={height} margin={margin}
        xScale={xScale} yScale={yScale}
        axis={axis} grid={grid}
        useSmartAxis
        onLabelTooltip={onLabelTooltip}
      >
          {/* Violin shapes */}
          {violinPaths.map((d, i) => {
            const x = (xScale(d.category) ?? 0) + bandWidth / 2;
            const fillColor = violin.fills[i % violin.fills.length];
            const strokeColor = violin.strokes[i % violin.strokes.length];
            const { stats } = d;

            const tooltipPayload: ViolinTooltipData = {
              category: d.category,
              min: stats.min,
              q1: stats.q1,
              median: stats.median,
              q3: stats.q3,
              max: stats.max,
            };

            return (
              <Group key={`violin-${uid}-${d.category}`}>
                {/* Violin body — positioned via wrapper g, animated via AnimatedElement */}
                <g transform={`translate(${x}, 0)`}>
                  <AnimatedElement
                    animate={animate}
                    element="path"
                    d={d.pathD}
                    fill={fillColor}
                    fillOpacity={violin.fillOpacity}
                    stroke={strokeColor}
                    strokeWidth={violin.strokeWidth}
                    variants={violinVariants}
                    custom={i}
                    style={{ transformOrigin: `0px ${innerHeight / 2}px`, cursor: 'pointer' }}
                    onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                      handleMouseMove(e, i, tooltipPayload)
                    }
                    onMouseLeave={handleMouseLeave}
                  />
                </g>

                {/* Median line */}
                {(() => {
                  const medianY = yScale(stats.median);
                  const medianKde = d.kde.reduce((closest, p) =>
                    Math.abs(p.x - stats.median) < Math.abs(closest.x - stats.median) ? p : closest,
                  );
                  const halfLine =
                    (medianKde.density / maxDensity) * (bandWidth / 2);
                  return (
                    <line
                      x1={x - halfLine}
                      y1={medianY}
                      x2={x + halfLine}
                      y2={medianY}
                      stroke={median.stroke}
                      strokeWidth={median.strokeWidth}
                      pointerEvents="none"
                    />
                  );
                })()}

                {/* Quartile dots (Q1, median, Q3) */}
                <circle
                  cx={x}
                  cy={yScale(stats.q1)}
                  r={quartile.radius}
                  fill={quartile.fill}
                  pointerEvents="none"
                />
                <circle
                  cx={x}
                  cy={yScale(stats.median)}
                  r={quartile.radius + 1}
                  fill={quartile.fill}
                  pointerEvents="none"
                />
                <circle
                  cx={x}
                  cy={yScale(stats.q3)}
                  r={quartile.radius}
                  fill={quartile.fill}
                  pointerEvents="none"
                />
              </Group>
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                if (typeof v === 'string') {
                  const bandX = xScale(v);
                  return bandX != null ? bandX + bandWidth / 2 : null;
                }
                return null;
              },
              resolveY: (v) => yScale(v) ?? null,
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
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.category}</div>
            <div>Max: ${data.max}K</div>
            <div>Q3: ${Math.round(data.q3)}K</div>
            <div>Median: ${Math.round(data.median)}K</div>
            <div>Q1: ${Math.round(data.q1)}K</div>
            <div>Min: ${data.min}K</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
