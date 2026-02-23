import React, { useMemo } from 'react';
import { scaleLinear, scaleQuantize } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { computeHexBins, hexagonPoints, resolveData } from './HexbinPlot.data';
import type { HexCell } from './HexbinPlot.data';
import { createHexbinStyles } from './HexbinPlot.styles';
import { createHexbinPlotMotion, hexVariants as __hexVariants_default } from './HexbinPlot.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */

export function HexbinPlot({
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
    createStyles: createHexbinStyles,
    createMotion: createHexbinPlotMotion,
    styleOverrides,
    motionOverrides,
  });
  const hexVariants = (motionResult?.hexVariants ?? __hexVariants_default) as typeof __hexVariants_default;
  const { hexbinData: __data, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, colorRange, hex, legend, axis, grid } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<HexCell>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear<number>({
    domain: xDomain,
    range: [0, innerWidth],
  });

  const yScale = scaleLinear<number>({
    domain: yDomain,
    range: [innerHeight, 0],
  });

  const HEX_RADIUS = Math.max(8, Math.min(innerWidth, innerHeight) / 18);

  const cells = useMemo(
    () => computeHexBins(__data, HEX_RADIUS, xScale, yScale),
    [innerWidth, innerHeight, HEX_RADIUS],
  );

  const maxCount = useMemo(
    () => Math.max(...cells.map((c) => c.count), 1),
    [cells],
  );

  const colorScale = scaleQuantize<string>({
    domain: [1, maxCount],
    range: colorRange as string[],
  });

  const hexPoints = useMemo(() => hexagonPoints(HEX_RADIUS), [HEX_RADIUS]);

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
          {/* Hex cells */}
          {cells.map((cell, i) => {
            const color = colorScale(cell.count) ?? (colorRange as string[])[0];
            return (
              <AnimatedElement
                key={`hex-${uid}-${i}`}
                animate={animate}
                element="polygon"
                points={hexPoints}
                transform={`translate(${cell.cx},${cell.cy})`}
                fill={color}
                fillOpacity={hex.opacity}
                stroke={hex.stroke}
                strokeWidth={hex.strokeWidth}
                variants={hexVariants}
                custom={i}
                style={{ cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGPolygonElement>) =>
                  handleMouseMove(e, i, cell)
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
              resolveX: (v) => {
                if (typeof v === 'number') return xScale(v) ?? null;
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

          {/* Legend */}
          <Group top={innerHeight + 36} left={innerWidth / 2 - legend.barWidth / 2}>
            <defs>
              <linearGradient id={`hex-legend-${uid}`} x1="0" x2="1" y1="0" y2="0">
                {(colorRange as string[]).map((c: string, i: number) => (
                  <stop
                    key={i}
                    offset={`${(i / (colorRange.length - 1)) * 100}%`}
                    stopColor={c}
                  />
                ))}
              </linearGradient>
            </defs>
            <rect
              width={legend.barWidth}
              height={legend.barHeight}
              fill={`url(#hex-legend-${uid})`}
              rx={2}
            />
            <text
              x={0}
              y={legend.barHeight + 14}
              fontSize={legend.fontSize}
              fontFamily={legend.fontFamily}
              fill={legend.textColor}
            >
              1
            </text>
            <text
              x={legend.barWidth}
              y={legend.barHeight + 14}
              fontSize={legend.fontSize}
              fontFamily={legend.fontFamily}
              fill={legend.textColor}
              textAnchor="end"
            >
              {maxCount}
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
            <div>
              <strong>Points:</strong> {data.count}
            </div>
            <div>
              <strong>Position:</strong> ({Math.round(data.cx)},{' '}
              {Math.round(data.cy)})
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
