import React from 'react';
import { Stack } from '@visx/shape';
import { scaleLinear, scaleOrdinal } from '@visx/scale';
import { motion } from 'framer-motion';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useZoomableChart } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip, CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { InteractiveLegend } from '@core/components';
import type { LegendItem } from '@core/components';
import { AxisZoomStrip } from '@core/components';
import { ZoomControls } from '@core/components';
import { useChartInView } from '@core/motion';
import { resolveData, getYear } from './StreamGraph.data';
import { createStreamStyles } from './StreamGraph.styles';
import { createStreamGraphMotion, clipTransition as __clipTransition_default, fadeVariants as __fadeVariants_default } from './StreamGraph.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { max } from 'd3-array';

interface TooltipData {
  genre: string;
  year: number;
  value: number;
}

export function StreamGraph({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createStreamStyles,
    createMotion: createStreamGraphMotion,
    styleOverrides,
    motionOverrides,
  });
  const inView = useChartInView();
  const clipTransition = (motionResult?.clipTransition ?? __clipTransition_default) as typeof __clipTransition_default;
  const fadeVariants = (motionResult?.fadeVariants ?? __fadeVariants_default) as typeof __fadeVariants_default;

  const { streamData: __data, genres, yearDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid } = mergedStyles;
  const { hoveredKey: hoveredGenre, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData, string>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();
  const { isVisible, visibleKeys, toggleSeries } = useSeriesToggle([...genres]);

  const legendItems: LegendItem[] = [...genres].map((genre) => ({
    key: genre,
    label: genre,
    color: mergedStyles.genreColors[genre],
  }));

  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  const fullXDomain: [number, number] = [yearDomain[0], yearDomain[1]];
  const { zoomDomain, isZoomed, resetZoom, handlePan, filterData, fullDomain: resolvedFullDomain, scalesRef, handleStripBrush, handleZoomWheel, zoomContainerRef, zoomIn, zoomOut } = useZoomableChart({ fullXDomain, innerWidth });

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const clipId = `stream-clip-${uid}`;

  // Filter data to zoomed domain
  const displayData = filterData(__data, (d) => d.year);

  // Transform data for stack
  const keys = [...visibleKeys];

  // Calculate max sum for y scale (based on filtered data)
  const maxSum = max(displayData, (d) => {
    return visibleKeys.reduce((sum, genre) => sum + (d[genre] ?? 0), 0);
  }) ?? 0;

  const zoomedXDomain = zoomDomain ?? yearDomain;

  const xScale = scaleLinear({
    domain: zoomedXDomain,
    range: [0, innerWidth],
  });

  scalesRef.current = { xScale };

  const yScale = scaleLinear({
    domain: [-maxSum / 2, maxSum / 2],
    range: [innerHeight, 0],
  });

  const colorScale = scaleOrdinal({
    domain: keys,
    range: keys.map((k) => mergedStyles.genreColors[k]),
  });

  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection, width, height }} onTouchStart={markTouch}>
      <div style={{ position: 'relative', flex: '1 1 auto', minWidth: 0 }}>
        <CartesianFrame
          width={chartWidth}
          height={chartHeight}
          margin={margin}
          xScale={xScale}
          yScale={yScale}
          axis={axis}
          grid={grid}
          useSmartAxis
          svgRef={zoomContainerRef as React.Ref<SVGSVGElement>}
          numTicksX={10}
          numTicksY={5}
          tickFormatX={(v) => String(v)}
          tickFormatY={(v) => Math.abs(v as number).toString()}
          onLabelTooltip={onLabelTooltip}
        >
            <defs>
              <clipPath id={clipId}>
                {animate ? (
                  <motion.rect
                    x={0}
                    y={0}
                    height={innerHeight + margin.top + margin.bottom}
                    initial={{ width: 0 }}
                    animate={inView ? { width: innerWidth + margin.right } : { width: 0 }}
                    transition={clipTransition}
                  />
                ) : (
                  <rect x={0} y={0} width={innerWidth + margin.right} height={innerHeight + margin.top + margin.bottom} />
                )}
              </clipPath>
            </defs>

            <g clipPath={`url(#${clipId})`}>
              <Stack
                data={displayData}
                keys={keys}
                x={(d) => xScale(getYear(d.data)) ?? 0}
                offset="wiggle"
                order="ascending"
              >
                {({ stacks, path }) =>
                  stacks.map((stack) => {
                    const genre = stack.key;
                    const isHovered = hoveredGenre === genre;
                    const opacity = hoveredGenre === null
                      ? mergedStyles.layerOpacity
                      : isHovered
                        ? mergedStyles.layerHoverOpacity
                        : 0.3;

                    return (
                      <g key={`stack-${genre}`}>
                        <path
                          d={path(stack) || ''}
                          fill={colorScale(genre)}
                          opacity={opacity}
                          stroke={mergedStyles.strokeColor}
                          strokeWidth={mergedStyles.strokeWidth}
                          onMouseMove={(event) =>
                            handleMouseMove(event, genre, {
                              genre,
                              year: stack[0]?.data?.year ?? 0,
                              value: stack[0]?.data?.[genre] ?? 0,
                            })
                          }
                          onMouseLeave={handleMouseLeave}
                          style={{ cursor: 'pointer', transition: 'opacity 0.2s' }}
                        />
                      </g>
                    );
                  })
                }
              </Stack>
            </g>

            {/* Annotations */}
            {annotations && annotations.length > 0 && (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'cartesian',
                innerWidth,
                innerHeight,
                resolveX: (v) => xScale(v as number) ?? null,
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

            {/* Invisible overlay for wheel zoom */}
            <rect
              x={0}
              y={0}
              width={innerWidth}
              height={innerHeight}
              fill="transparent"
              pointerEvents="all"
              onWheel={handleZoomWheel}
            />

            {resolvedFullDomain && (
              <AxisZoomStrip
                innerWidth={innerWidth}
                innerHeight={innerHeight}
                zoomDomain={zoomDomain}
                fullDomain={resolvedFullDomain}
                onBrushEnd={handleStripBrush}
                onPan={handlePan}
                onReset={resetZoom}
              />
            )}
        </CartesianFrame>

        <AxisLabelTooltip tooltip={axisTooltip} />
        <ZoomControls isZoomed={isZoomed} onReset={resetZoom} onZoomIn={zoomIn} onZoomOut={zoomOut} marginBottom={margin.bottom} marginRight={margin.right} />

        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                {data.genre}
              </div>
              <div>
                Year: <strong>{data.year}</strong>
              </div>
              <div>
                Popularity: <strong>{data.value}</strong>
              </div>
            </>
          )}
        </ChartTooltip>
      </div>

      <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} />
    </div>
  );
}
