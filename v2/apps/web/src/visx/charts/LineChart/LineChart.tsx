import React from 'react';
import { LinePath, Bar } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scaleTime, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getX, getY, resolveData } from './LineChart.data';
import type { SeriesKey, LineDatum } from './LineChart.data';
import { createLineStyles } from './LineChart.styles';
import { createLineChartMotion, pathVariants as __pathVariants_default, pathTransition as __pathTransition_default } from './LineChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { bisector } from 'd3-array';
import { createDateFormatter, createValueFormatter } from '@core/utils';
import { seriesPalette } from '@core/theme';
import { useSeriesToggle } from '@core/hooks';
import { useZoomableChart } from '@core/hooks';
import { InteractiveLegend } from '@core/components';
import type { LegendItem } from '@core/components';
import { useChartLegend } from '@core/hooks';
import { AxisZoomStrip } from '@core/components';
import { ZoomControls } from '@core/components';
import type { Variants } from 'framer-motion';

const bisectDate = bisector<LineDatum, Date>((d) => d.date).left;

interface TooltipDatum {
  date: Date;
  values: Record<SeriesKey, number>;
}

export function LineChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createLineStyles,
    createMotion: createLineChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const pathVariants = (motionResult?.pathVariants ?? __pathVariants_default) as typeof __pathVariants_default;
  const pathTransition = (motionResult?.pathTransition ?? __pathTransition_default) as typeof __pathTransition_default;
  const { seriesKeys: __data, lineData, seriesData, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const formatDate = React.useMemo(
    () => createDateFormatter(lineData.map(d => d.date)),
    [lineData],
  );
  const formatYValue = React.useMemo(
    () => createValueFormatter(yDomain[1], { prefix: '$' }),
    [yDomain],
  );
  const { margin, axis, grid } = mergedStyles;

  const { isVisible, visibleKeys, toggleSeries } = useSeriesToggle(__data);
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  // Safe accessor for series styles — external data may have arbitrary keys
  const ss = (key: string, idx?: number) => {
    const s = mergedStyles.series[key as SeriesKey];
    if (s) return s;
    const i = idx ?? __data.indexOf(key as SeriesKey);
    return { label: key, color: seriesPalette[i % seriesPalette.length] };
  };

  const legendItems: LegendItem[] = __data.map((key, i) => ({
    key,
    label: ss(key, i).label,
    color: ss(key, i).color,
  }));

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipDatum>();

  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });
  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  const fullXDomain: [number, number] = [xDomain[0].getTime(), xDomain[1].getTime()];
  const { zoomDomain, isZoomed, resetZoom, handlePan, filterData, fullDomain: resolvedFullDomain, handleStripBrush, handleZoomWheel, zoomContainerRef, scalesRef, zoomIn, zoomOut } = useZoomableChart({ fullXDomain, innerWidth });

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const visibleYDomain: [number, number] = [0, Math.max(
    ...visibleKeys.flatMap((k) => seriesData[k].map(getY))
  ) * 1.1];

  const zoomedXDomain = zoomDomain ? [new Date(zoomDomain[0]), new Date(zoomDomain[1])] : xDomain;
  const xScale = scaleTime({ domain: zoomedXDomain, range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: visibleYDomain, range: [innerHeight, 0], nice: true });

  scalesRef.current = { xScale };
  const tickCount = Math.max(2, Math.floor(innerWidth / 80));

  // Build animated path variants that embed the transition per-series via custom prop
  const animatedPathVariants: Variants = {
    hidden: pathVariants.hidden,
    visible: (seriesIdx: number) => {
      const base = typeof pathVariants.visible === 'function'
        ? (pathVariants.visible as (idx: number) => Record<string, unknown>)(seriesIdx)
        : pathVariants.visible;
      return {
        ...base,
        transition: pathTransition(seriesIdx),
      };
    },
  };

  const handleTooltip = (event: React.TouchEvent<SVGRectElement> | React.MouseEvent<SVGRectElement>) => {
    const svgEvent = event as React.MouseEvent<SVGRectElement>;
    const rect = svgEvent.currentTarget.getBoundingClientRect();
    const chartX = (svgEvent.clientX ?? (event as React.TouchEvent<SVGRectElement>).touches?.[0]?.clientX ?? 0) - rect.left;
    const x0 = xScale.invert(chartX);

    // Use the revenue series (first series) as a reference for finding the nearest date
    const refKey = __data[0];
    const refData = seriesData[refKey];
    if (!refData || refData.length === 0) return;
    const index = bisectDate(refData, x0, 1);
    const d0 = refData[index - 1];
    const d1 = refData[index];
    let nearestIndex = index - 1;
    if (d1 && getX(d1)) {
      nearestIndex = x0.valueOf() - getX(d0).valueOf() > getX(d1).valueOf() - x0.valueOf() ? index : index - 1;
    }

    // Clamp index
    nearestIndex = Math.max(0, Math.min(nearestIndex, refData.length - 1));

    const date = getX(refData[nearestIndex]);
    const values = {} as Record<SeriesKey, number>;
    for (const key of __data) {
      values[key] = getY(seriesData[key][nearestIndex]);
    }

    handleMouseMove(svgEvent, nearestIndex, { date, values });
  };


  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }} onTouchStart={markTouch}>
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
          numTicksX={tickCount}
          tickFormatX={formatDate as (v: unknown) => string}
          tickFormatY={formatYValue as (v: unknown) => string}
          onLabelTooltip={onLabelTooltip}
        >
            {/* Lines */}
            {__data.filter((k): k is SeriesKey => isVisible(k)).map((key, seriesIndex) => {
              const filteredData = filterData(seriesData[key], (d) => getX(d).getTime());
              const color = ss(key).color;

              return (
                <g key={`line-${key}`}>
                  <LinePath
                    data={filteredData}
                    x={(d) => xScale(getX(d)) ?? 0}
                    y={(d) => yScale(getY(d)) ?? 0}
                    curve={curveMonotoneX}
                  >
                    {({ path }) => {
                      const d = path(filteredData) || '';
                      return (
                        <AnimatedElement
                          animate={animate}
                          element="path"
                          d={d}
                          fill="none"
                          stroke={color}
                          strokeWidth={mergedStyles.strokeWidth}
                          variants={animatedPathVariants}
                          custom={seriesIndex}
                        />
                      );
                    }}
                  </LinePath>
                </g>
              );
            })}

            {/* Tooltip crosshair and highlighted dots */}
            {tooltipProps.tooltipOpen && tooltipProps.tooltipData && (
              <>
                <line
                  x1={xScale(tooltipProps.tooltipData.date)}
                  x2={xScale(tooltipProps.tooltipData.date)}
                  y1={0}
                  y2={innerHeight}
                  stroke={tokens.colors.textMuted}
                  strokeWidth={1}
                  strokeDasharray="4,4"
                  strokeOpacity={0.7}
                  pointerEvents="none"
                />
                {__data.filter((k): k is SeriesKey => isVisible(k)).map((key) => (
                  <circle
                    key={`tooltip-dot-${key}`}
                    cx={xScale(tooltipProps.tooltipData!.date)}
                    cy={yScale(tooltipProps.tooltipData!.values[key])}
                    r={6}
                    fill={ss(key).color}
                    stroke={tokens.colors.surface}
                    strokeWidth={2}
                    pointerEvents="none"
                  />
                ))}
              </>
            )}

            {/* Annotations */}
            {annotations && annotations.length > 0 && (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'cartesian',
                innerWidth,
                innerHeight,
                resolveX: (v) => {
                  if (typeof v === 'string') return xScale(new Date(v)) ?? null;
                  return xScale(new Date(v as number)) ?? null;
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

            {/* Transparent overlay for mouse events + wheel zoom */}
            <Bar
              x={0}
              y={0}
              width={innerWidth}
              height={innerHeight}
              fill="transparent"
              onTouchStart={handleTooltip}
              onTouchMove={handleTooltip}
              onMouseMove={handleTooltip}
              onMouseLeave={handleMouseLeave}
              onWheel={handleZoomWheel}            />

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

        <ZoomControls isZoomed={isZoomed} onReset={resetZoom} onZoomIn={zoomIn} onZoomOut={zoomOut} marginBottom={margin.bottom} marginRight={margin.right} />
        <AxisLabelTooltip tooltip={axisTooltip} />

        {/* Tooltip */}
        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                {data.date.toLocaleDateString('en', { month: 'short', year: 'numeric' })}
              </div>
              {__data.filter((k): k is SeriesKey => isVisible(k)).map((key) => (
                <div key={key} style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      style={{
                        display: 'inline-block',
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: ss(key).color,
                      }}
                    />
                    {ss(key).label}
                  </span>
                  <strong style={{ color: ss(key).color }}>
                    {formatYValue(data.values[key])}
                  </strong>
                </div>
              ))}
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} shape="circle" />
    </div>
  );
}
