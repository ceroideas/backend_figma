import React, { useCallback } from 'react';
import { AreaClosed, Bar } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scaleTime, scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { localPoint } from '@visx/event';
import { bisector } from 'd3-array';

import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useZoomableChart } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { SmartAxisBottom, useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { ZoomControls } from '@core/components';
import { AxisZoomStrip } from '@core/components';
import { AnnotationLayer } from '@core/components';

import { dateDomain, resolveData } from './HorizonChart.data';
import type { HorizonDatum, HorizonSeries } from './HorizonChart.data';
import { createHorizonStyles } from './HorizonChart.styles';
import { createHorizonChartMotion, bandVariants as __bandVariants_default } from './HorizonChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';

const NUM_BANDS = 3;

interface TooltipData {
  series: string;
  date: string;
  value: number;
}

const bisectDate = bisector<HorizonDatum, Date>((d) => new Date(d.date)).left;

export function HorizonChart({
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
    createStyles: createHorizonStyles,
    createMotion: createHorizonChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const bandVariants = (motionResult?.bandVariants ?? __bandVariants_default) as typeof __bandVariants_default;

  const { horizonData: __data, globalMax } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin } = mergedStyles;
  const { hoveredKey, handleMouseLeave, tooltipProps, showTooltip } =
    useChartTooltip<TooltipData, string>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const seriesCount = __data.length;
  const totalGaps = (seriesCount - 1) * mergedStyles.rowGap;
  const axisSpace = 24;
  const rowHeight = Math.max(
    8,
    innerWidth > 0 && innerHeight > 0
      ? (innerHeight - totalGaps - axisSpace) / seriesCount
      : 8,
  );

  const bandMax = globalMax / NUM_BANDS;

  const labelWidth = 60;
  const chartLeft = margin.left + labelWidth;
  const chartWidth = Math.max(1, innerWidth - labelWidth);

  // Zoom support for time-series
  const fullXDomain: [number, number] = [dateDomain[0].getTime(), dateDomain[1].getTime()];
  const zoom = useZoomableChart({ fullXDomain, innerWidth: chartWidth });

  const xScaleChart = React.useMemo(() => {
    const domain = zoom.isZoomed && zoom.zoomDomain
      ? [new Date(zoom.zoomDomain[0]), new Date(zoom.zoomDomain[1])] as [Date, Date]
      : dateDomain;
    return scaleTime({ domain, range: [0, chartWidth] });
  }, [zoom.isZoomed, zoom.zoomDomain, chartWidth]);

  // Store scale reference for zoom
  React.useEffect(() => {
    const zd = zoom.zoomDomain;
    const numScale = scaleLinear({
      domain: zoom.isZoomed && zd ? zd : fullXDomain,
      range: [0, chartWidth],
    });
    zoom.scalesRef.current = { xScale: numScale };
  }, [zoom.isZoomed, zoom.zoomDomain, chartWidth, fullXDomain]);

  /* ---------- tooltip handler (bisect-based snapping) ---------- */
  const handleTooltip = useCallback(
    (
      event: React.TouchEvent<SVGRectElement> | React.MouseEvent<SVGRectElement>,
      series: HorizonSeries,
      rowTop: number,
    ) => {
      const coords = localPoint(event);
      if (!coords) return;
      const chartX = coords.x - chartLeft;
      const x0 = xScaleChart.invert(chartX);
      const idx = bisectDate(series.values, x0, 1);
      const d0 = series.values[idx - 1];
      const d1 = series.values[idx];
      let datum = d0;
      if (d1) {
        datum =
          x0.valueOf() - new Date(d0.date).valueOf() >
          new Date(d1.date).valueOf() - x0.valueOf()
            ? d1
            : d0;
      }
      if (!datum) return;
      showTooltip({
        tooltipData: {
          series: series.label,
          date: datum.date,
          value: datum.value,
        },
        tooltipLeft: xScaleChart(new Date(datum.date)) + chartLeft,
        tooltipTop: rowTop + margin.top + rowHeight / 2,
      });
    },
    [xScaleChart, chartLeft, margin.top, rowHeight, showTooltip],
  );

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const yScaleRow = scaleLinear({
    domain: [0, bandMax],
    range: [rowHeight, 0],
    clamp: true,
  });

  const tickCount = Math.max(2, Math.floor(chartWidth / 90));

  /* ---------- clamp helper ---------- */
  function clampedData(
    values: HorizonDatum[],
    bandIndex: number,
    positive: boolean,
  ): HorizonDatum[] {
    const lo = bandIndex * bandMax;
    return values.map((d) => {
      const raw = positive ? Math.max(0, d.value) : Math.max(0, -d.value);
      const shifted = raw - lo;
      const clamped = Math.max(0, Math.min(bandMax, shifted));
      return { date: d.date, value: clamped };
    });
  }

  const axisTop = seriesCount * (rowHeight + mergedStyles.rowGap) - mergedStyles.rowGap;

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width}
        height={height}
        margin={{ top: margin.top, right: 0, bottom: margin.bottom, left: 0 }}
        xScale={xScaleChart}
        yScale={yScaleRow}
        axis={mergedStyles.axis}
        grid={{ stroke: 'transparent', strokeOpacity: 0, strokeDasharray: '' }}
        useSmartAxis
        svgRef={zoom.zoomContainerRef as React.Ref<SVGSVGElement>}
        numTicksX={0}
        numTicksY={0}
        baseline={false}
      >
        {/* One clip-path per series for staggered reveal */}
        <defs>
          {__data.map((_, si) => {
            const clipId = `hz-clip-${uid}-${si}`;
            return (
              <clipPath key={clipId} id={clipId}>
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={0}
                  y={0}
                  height={rowHeight}
                  width={animate ? undefined : chartWidth}
                  variants={bandVariants}
                  custom={si}
                />
              </clipPath>
            );
          })}
        </defs>
          {__data.map((series, si) => {
            const rowTop = si * (rowHeight + mergedStyles.rowGap);
            const clipId = `hz-clip-${uid}-${si}`;

            return (
              <Group key={series.label} top={rowTop}>
                {/* Series label on the left */}
                <text
                  x={margin.left + labelWidth - 8}
                  y={rowHeight / 2}
                  textAnchor="end"
                  dominantBaseline="central"
                  fill={mergedStyles.labelColor}
                  fontSize={mergedStyles.labelFontSize}
                  fontFamily={mergedStyles.labelFontFamily}
                  fontWeight={500}
                >
                  {series.label}
                </text>

                {/* Horizon bands */}
                <Group left={chartLeft}>
                  {/* Background baseline */}
                  <line
                    x1={0}
                    y1={rowHeight}
                    x2={chartWidth}
                    y2={rowHeight}
                    stroke={tokens.colors.borderLight}
                    strokeWidth={0.5}
                  />

                  <g clipPath={`url(#${clipId})`}>
                    {/* Positive bands (back to front: band 0 lightest, band 2 darkest) */}
                    {Array.from({ length: NUM_BANDS }).map((_, bi) => {
                      const bandData = clampedData(series.values, bi, true);
                      const hasValues = bandData.some((d) => d.value > 0);
                      if (!hasValues) return null;
                      return (
                        <AreaClosed
                          key={`pos-${bi}`}
                          data={bandData}
                          x={(d) => xScaleChart(new Date(d.date)) ?? 0}
                          y={(d) => yScaleRow(d.value) ?? 0}
                          yScale={yScaleRow}
                          curve={curveMonotoneX}
                          fill={mergedStyles.positiveBands[bi]}
                        />
                      );
                    })}

                    {/* Negative bands (back to front: band 0 lightest, band 2 darkest) */}
                    {Array.from({ length: NUM_BANDS }).map((_, bi) => {
                      const bandData = clampedData(series.values, bi, false);
                      const hasValues = bandData.some((d) => d.value > 0);
                      if (!hasValues) return null;
                      return (
                        <AreaClosed
                          key={`neg-${bi}`}
                          data={bandData}
                          x={(d) => xScaleChart(new Date(d.date)) ?? 0}
                          y={(d) => yScaleRow(d.value) ?? 0}
                          yScale={yScaleRow}
                          curve={curveMonotoneX}
                          fill={mergedStyles.negativeBands[bi]}
                        />
                      );
                    })}
                  </g>

                  {/* Tooltip overlay per row */}
                  <Bar
                    x={0}
                    y={0}
                    width={chartWidth}
                    height={rowHeight}
                    fill="transparent"
                    onTouchStart={(e) => handleTooltip(e as any, series, rowTop)}
                    onTouchMove={(e) => handleTooltip(e as any, series, rowTop)}
                    onMouseMove={(e) => handleTooltip(e as any, series, rowTop)}
                    onMouseLeave={handleMouseLeave}
                  />
                </Group>
              </Group>
            );
          })}

          {/* Shared AxisBottom at the very bottom */}
          <Group left={chartLeft}>
            <line
              x1={0}
              y1={axisTop}
              x2={chartWidth}
              y2={axisTop}
              stroke={mergedStyles.axis.baselineStroke}
              strokeWidth={mergedStyles.axis.baselineWidth}
            />
            <SmartAxisBottom
              top={axisTop}
              scale={xScaleChart}
              innerWidth={chartWidth}
              innerHeight={axisTop}
              numTicks={tickCount}
              stroke="transparent"
              tickStroke="transparent"
              tickLength={0}
              hideAxisLine
              hideTicks
              tickFormat={(v) => {
                const d = v as Date;
                return d.toLocaleDateString('en', {
                  month: 'short',
                  day: 'numeric',
                });
              }}
              tickLabelProps={{
                fill: mergedStyles.axis.tickLabelColor,
                fontSize: mergedStyles.axis.tickLabelFontSize,
                fontFamily: mergedStyles.axis.tickLabelFontFamily,
                textAnchor: 'middle' as const,
                dy: '0.75em',
              }}
              onLabelTooltip={onLabelTooltip}
            />

            {/* Zoom strip below axis */}
            <AxisZoomStrip
              innerWidth={chartWidth}
              innerHeight={axisTop}
              zoomDomain={zoom.zoomDomain}
              fullDomain={zoom.fullDomain!}
              onBrushEnd={zoom.handleStripBrush}
              onPan={zoom.handlePan}
              onReset={zoom.resetZoom}
            />
          </Group>

          {/* Zoom wheel overlay */}
          <rect
            x={chartLeft}
            y={0}
            width={chartWidth}
            height={axisTop}
            fill="transparent"
            pointerEvents="all"
            onWheel={zoom.handleZoomWheel}
          />

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth: chartWidth,
              innerHeight: axisTop,
              resolveX: (v) => {
                if (typeof v === 'string') {
                  const date = new Date(v);
                  if (!isNaN(date.getTime())) return xScaleChart(date) ?? null;
                  return null;
                }
                return xScaleChart(new Date(v)) ?? null;
              },
              resolveY: (v) => {
                const rowIdx = Math.min(Math.max(0, Math.floor(v)), seriesCount - 1);
                return rowIdx * (rowHeight + mergedStyles.rowGap) + rowHeight / 2;
              },
            };
            return (
              <Group left={chartLeft}>
                <AnnotationLayer
                  annotations={annotations}
                  resolver={resolver}
                  animate={animate}
                  editorActive={editorActive}
                  selectedId={selectedAnnotationId}
                  onSelect={onAnnotationSelect}
                />
              </Group>
            );
          })()}
      </CartesianFrame>

      <AxisLabelTooltip tooltip={axisTooltip} />

      <ZoomControls
        isZoomed={zoom.isZoomed}
        onReset={zoom.resetZoom}
        onZoomIn={zoom.zoomIn}
        onZoomOut={zoom.zoomOut}
        marginBottom={margin.bottom}
        marginRight={margin.right}
      />

      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              {data.series}
            </div>
            <div>
              Date:{' '}
              <strong>
                {new Date(data.date).toLocaleDateString('en', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </strong>
            </div>
            <div>
              Value: <strong>{data.value}</strong>
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
