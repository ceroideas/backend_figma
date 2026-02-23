import React, { useId } from 'react';
import { AreaClosed, LinePath } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scaleLinear } from '@visx/scale';
import { useTooltip, TooltipWithBounds } from '@visx/tooltip';
import { localPoint } from '@visx/event';
import { motion } from 'framer-motion';
import { ridgeData, getGroup, getPoints, fromExportRows } from './RidgelineChart.data';
import type { RidgeDatum } from './RidgelineChart.data';
import { createRidgelineStyles } from './RidgelineChart.styles';
import { useTheme } from '@core/theme';
import { getTooltipStyles } from '@core/theme';
import { createRidgelineChartMotion, ridgeVariants as __ridgeVariants_default } from './RidgelineChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import { deepMerge } from '@core/utils';
import { useChartInView } from '@core/motion';
import { CartesianFrame } from '@core/components';

interface TooltipData {
  group: string;
  x: number;
  y: number;
}

export function RidgelineChart({ width, height, animate = true, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, chartTheme } = useTheme();
  const __styles = React.useMemo(() => createRidgelineStyles(tokens, chartTheme), [tokens, chartTheme]);
  const __motionResult = React.useMemo(
    () => motionOverrides ? createRidgelineChartMotion(motionOverrides as Record<string, unknown>) : null,
    [motionOverrides],
  );
  const inView = useChartInView();
  const ridgeVariants = __motionResult?.ridgeVariants ?? __ridgeVariants_default;
  const __data = React.useMemo(
    () => externalData
      ? fromExportRows(externalData as ExportRow[])
      : ridgeData,
    [externalData],
  );
  const uid = useId();
  const mergedStyles = styleOverrides ? deepMerge(__styles, styleOverrides) : __styles;
  const tooltipStyle = React.useMemo(() => getTooltipStyles(chartTheme), [chartTheme]);
  const { margin, axis } = mergedStyles;

  const {
    tooltipData,
    tooltipLeft,
    tooltipTop,
    tooltipOpen,
    showTooltip,
    hideTooltip,
  } = useTooltip<TooltipData>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const numGroups = __data.length;

  // Each row gets a base height; overlap shrinks the total footprint
  const rowHeight = innerHeight / (numGroups * (1 - mergedStyles.rowOverlap) + mergedStyles.rowOverlap);

  // Shared x-scale across all ridges
  const xScale = scaleLinear({
    domain: [0, 100],
    range: [0, innerWidth],
  });

  // Per-ridge y-scale: maps density value to height within its row
  const maxY = Math.max(
    ...__data.flatMap((d) => getPoints(d).map((p) => p.y)),
  );

  const yScale = scaleLinear({
    domain: [0, maxY],
    range: [0, rowHeight * 0.85],
    nice: true,
  });

  // Bottom-to-top rendering order for correct overlap (last group on top)
  const reversedData = [...__data].reverse();

  const tickCount = Math.max(2, Math.floor(innerWidth / 80));

  const handleMouseMove = (
    event: React.MouseEvent<SVGPathElement> | React.TouchEvent<SVGPathElement>,
    datum: RidgeDatum,
  ) => {
    const coords = localPoint(event);
    if (!coords) return;
    const chartX = coords.x - margin.left;
    const xValue = xScale.invert(chartX);
    const points = getPoints(datum);

    // Find closest point
    let closest = points[0];
    let minDist = Math.abs(closest.x - xValue);
    for (const pt of points) {
      const dist = Math.abs(pt.x - xValue);
      if (dist < minDist) {
        minDist = dist;
        closest = pt;
      }
    }

    showTooltip({
      tooltipData: {
        group: getGroup(datum),
        x: Math.round(closest.x),
        y: Math.round(closest.y * 1000) / 1000,
      },
      tooltipLeft: coords.x,
      tooltipTop: coords.y,
    });
  };

  // Frame-level Y scale for CartesianFrame (ridgelines handle their own per-row Y scales)
  const frameYScale = scaleLinear({ domain: [0, innerHeight], range: [innerHeight, 0] });

  return (
    <div style={{ position: 'relative' }}>
      <CartesianFrame
        width={width}
        height={height}
        margin={margin}
        xScale={xScale}
        yScale={frameYScale}
        axis={axis}
        grid={{ stroke: 'transparent', strokeOpacity: 0, strokeDasharray: '' }}
        numTicksX={tickCount}
        numTicksY={0}
      >
          {reversedData.map((datum, reversedIndex) => {
            const originalIndex = numGroups - 1 - reversedIndex;
            // Y baseline for each row: bottom-up stacking with overlap
            const rowBaseline = innerHeight - originalIndex * rowHeight * (1 - mergedStyles.rowOverlap) - rowHeight;
            const points = getPoints(datum);

            const ridgeContent = (
              <>
                {/* White background fill for occlusion effect */}
                <AreaClosed
                  data={points}
                  x={(p) => xScale(p.x) ?? 0}
                  y={(p) => rowHeight - yScale(p.y)}
                  yScale={scaleLinear({ domain: [0, rowHeight], range: [rowHeight, 0] })}
                  curve={curveMonotoneX}
                  fill={mergedStyles.backgroundFill}
                />
                {/* Colored area */}
                <AreaClosed
                  data={points}
                  x={(p) => xScale(p.x) ?? 0}
                  y={(p) => rowHeight - yScale(p.y)}
                  yScale={scaleLinear({ domain: [0, rowHeight], range: [rowHeight, 0] })}
                  curve={curveMonotoneX}
                  fill={mergedStyles.fillColor}
                  fillOpacity={mergedStyles.fillOpacity}
                />
                {/* Stroke line on top */}
                <LinePath
                  data={points}
                  x={(p) => xScale(p.x) ?? 0}
                  y={(p) => rowHeight - yScale(p.y)}
                  curve={curveMonotoneX}
                  stroke={mergedStyles.strokeColor}
                  strokeWidth={mergedStyles.strokeWidth}
                />
                {/* Invisible wider path for easier hover */}
                <LinePath
                  data={points}
                  x={(p) => xScale(p.x) ?? 0}
                  y={(p) => rowHeight - yScale(p.y)}
                  curve={curveMonotoneX}
                  stroke="transparent"
                  strokeWidth={20}
                  onMouseMove={(e: React.MouseEvent<SVGPathElement>) => handleMouseMove(e, datum)}
                  onTouchMove={(e: React.TouchEvent<SVGPathElement>) => handleMouseMove(e, datum)}
                  onMouseLeave={() => hideTooltip()}
                  style={{ cursor: 'pointer' }}
                />
                {/* Row label */}
                <text
                  x={-8}
                  y={rowHeight - 4}
                  textAnchor="end"
                  fill={mergedStyles.labelColor}
                  fontSize={mergedStyles.labelFontSize}
                  fontFamily={mergedStyles.labelFontFamily}
                >
                  {getGroup(datum)}
                </text>
              </>
            );

            return (
              <g
                key={`ridge-${uid}-${originalIndex}`}
                transform={`translate(0, ${rowBaseline})`}
              >
                {animate ? (
                  <motion.g
                    variants={ridgeVariants}
                    initial="hidden"
                    animate={inView ? 'visible' : 'hidden'}
                    custom={originalIndex}
                  >
                    {ridgeContent}
                  </motion.g>
                ) : (
                  ridgeContent
                )}
              </g>
            );
          })}
      </CartesianFrame>

      {/* Tooltip */}
      {tooltipOpen && tooltipData && (
        <TooltipWithBounds
          left={tooltipLeft}
          top={tooltipTop}
          style={tooltipStyle}
        >
          <div style={{ fontWeight: 600, marginBottom: 4 }}>
            {tooltipData.group}
          </div>
          <div>
            X: <strong>{tooltipData.x}</strong>
          </div>
          <div>
            Density: <strong>{tooltipData.y}</strong>
          </div>
        </TooltipWithBounds>
      )}
    </div>
  );
}
