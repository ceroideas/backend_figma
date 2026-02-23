import React, { useCallback } from 'react';
import { AreaClosed, LinePath } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scaleTime, scaleLinear } from '@visx/scale';
import { LinearGradient } from '@visx/gradient';
import { motion } from 'framer-motion';
import { resolveData } from './RevenueForecastChart.data';
import type { RevenueForecastDatum } from './RevenueForecastChart.data';
import { createRevenueForecastStyles } from './RevenueForecastChart.styles';
import { createRevenueForecastMotion, clipTransition as __clipTransition_default, bandVariants as __bandVariants_default } from './RevenueForecastChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { CartesianFrame, AnnotationLayer, InteractiveLegend, ChartTooltip, AnimatedElement } from '@core/components';
import { DropLine } from '@core/components';
import type { LegendItem } from '@core/components';
import { useSeriesToggle, useChartSetup, useChartTooltip, useChartLegend, useZoomableChart } from '@core/hooks';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { AxisZoomStrip, ZoomControls } from '@core/components';
import { createDateFormatter, createValueFormatter } from '@core/utils';
import { useChartInView } from '@core/motion';

export function RevenueForecastChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createRevenueForecastStyles,
    createMotion: createRevenueForecastMotion,
    styleOverrides,
    motionOverrides,
  });
  const inView = useChartInView();
  const clipTransition = (motionResult?.clipTransition ?? __clipTransition_default) as typeof __clipTransition_default;
  const bandVariants = (motionResult?.bandVariants ?? __bandVariants_default) as typeof __bandVariants_default;

  const __ds = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const clipId = `rfv2-clip-${uid}`;
  const histGradId = `rfv2-hist-grad-${uid}`;

  const { margin, axis, grid } = mergedStyles;

  const seriesKeys = ['actual', 'forecast', 'band1', 'band2', 'band3'] as const;
  const { isVisible, toggleSeries } = useSeriesToggle(seriesKeys);

  const legendItems: LegendItem[] = [
    { key: 'actual', label: 'Actual', color: mergedStyles.historyLine, shape: 'line' },
    { key: 'forecast', label: 'Forecast', color: mergedStyles.medianLine, shape: 'dashed-line', dashArray: '4,2' },
    { key: 'band1', label: '68% CI', color: mergedStyles.band1Fill, shape: 'square' },
    { key: 'band2', label: '90% CI', color: mergedStyles.band2Fill, shape: 'square' },
    { key: 'band3', label: '95% CI', color: mergedStyles.band3Fill, shape: 'square' },
  ];

  const { chartWidth, chartHeight } = useChartLegend({ width, height, position: 'top', overlay: true });

  const { hoveredKey, handleMouseLeave, showAtPoint, tooltipProps } =
    useChartTooltip<RevenueForecastDatum>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const fullXDomain: [number, number] = [__ds.xDomain[0].getTime(), __ds.xDomain[1].getTime()];

  const { zoomDomain, isZoomed, resetZoom, handlePan, filterData, fullDomain: resolvedFullDomain, handleStripBrush, zoomContainerRef, scalesRef, zoomIn, zoomOut } = useZoomableChart({ fullXDomain, innerWidth });

  const zoomedXDomain = zoomDomain ? [new Date(zoomDomain[0]), new Date(zoomDomain[1])] : __ds.xDomain;
  const xScale = scaleTime({ domain: zoomedXDomain, range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: __ds.yDomain, range: [innerHeight, 0], nice: true });
  scalesRef.current = { xScale };

  const xAcc = (d: RevenueForecastDatum) => xScale(d.date) ?? 0;
  const forecastX = xScale(__ds.forecastBoundary) ?? 0;

  // Filter data for zoom
  const visibleHistory = filterData(__ds.historyData, (d) => d.date.getTime());
  const visibleForecast = filterData(__ds.forecastData, (d) => d.date.getTime());
  const visibleAll = filterData(__ds.allData, (d) => d.date.getTime());

  const bandAreaData = (
    low: (d: RevenueForecastDatum) => number,
    high: (d: RevenueForecastDatum) => number,
  ) =>
    visibleForecast.map((d) => ({
      date: d.date,
      y0: low(d),
      y1: high(d),
    }));

  const band3 = bandAreaData((d) => d.band3Low!, (d) => d.band3High!);
  const band2 = bandAreaData((d) => d.band2Low!, (d) => d.band2High!);
  const band1 = bandAreaData((d) => d.band1Low!, (d) => d.band1High!);

  const formatDateLabel = React.useMemo(
    () => createDateFormatter(__ds.allData.map((d) => d.date)),
    [__ds.allData],
  );

  const formatValue = React.useMemo(
    () => createValueFormatter(__ds.yDomain[1], { prefix: '$' }),
    [__ds.yDomain],
  );

  const tickCount = Math.max(4, Math.floor(innerWidth / 70));

  const handleTooltip = useCallback(
    (event: React.MouseEvent<SVGRectElement> | React.TouchEvent<SVGRectElement>) => {
      const svg = (event.currentTarget as SVGRectElement).ownerSVGElement;
      if (!svg) return;
      const point = svg.createSVGPoint();
      const clientEvent = 'touches' in event ? event.touches[0] : event;
      point.x = clientEvent.clientX;
      point.y = clientEvent.clientY;
      const ctm = svg.getScreenCTM()?.inverse();
      if (!ctm) return;
      const svgPoint = point.matrixTransform(ctm);
      const chartX = svgPoint.x - margin.left;
      const x0 = xScale.invert(chartX);
      let nearest: RevenueForecastDatum | null = null;
      let minDist = Infinity;
      let nearestIdx = 0;
      for (let i = 0; i < visibleAll.length; i++) {
        const d = visibleAll[i];
        const dist = Math.abs(d.date.getTime() - x0.getTime());
        if (dist < minDist) {
          minDist = dist;
          nearest = d;
          nearestIdx = i;
        }
      }
      if (nearest) {
        // Snap tooltip to data point — bypasses all event-based positioning
        showAtPoint(nearestIdx, nearest, {
          left: (xScale(nearest.date) ?? 0) + margin.left,
          top: (yScale(nearest.actual ?? nearest.median ?? 0) ?? 0) + margin.top,
        });
      }
    },
    [xScale, yScale, margin.left, margin.top, showAtPoint, visibleAll],
  );

  const tooltipDatum = tooltipProps.tooltipData;

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      {/* CartesianFrame absorbs svg, Group, GridRows, baseline, axes */}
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
        numTicksY={5}
        tickFormatX={formatDateLabel as (v: unknown) => string}
        tickFormatY={formatValue as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
        {/* Gradient def — works from any SVG tree position */}
        <LinearGradient
          id={histGradId}
          from={mergedStyles.historyGradientFrom}
          to={mergedStyles.historyGradientTo}
          fromOpacity={mergedStyles.historyGradientFromOpacity}
          toOpacity={mergedStyles.historyGradientToOpacity}
        />

        {/* Clip-path for reveal animation */}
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
              <rect
                x={0}
                y={0}
                width={innerWidth + margin.right}
                height={innerHeight + margin.top + margin.bottom}
              />
            )}
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          {/* Band 3 — widest, lightest */}
          {isVisible('band3') && (
            <AnimatedElement animate={animate} element="g" variants={bandVariants} custom={0}>
              <AreaClosed
                data={band3}
                x={(d) => xScale(d.date) ?? 0}
                y0={(d) => yScale(d.y0) ?? 0}
                y1={(d) => yScale(d.y1) ?? 0}
                yScale={yScale}
                curve={curveMonotoneX}
                fill={mergedStyles.band3Fill}
              />
            </AnimatedElement>
          )}

          {/* Band 2 — middle */}
          {isVisible('band2') && (
            <AnimatedElement animate={animate} element="g" variants={bandVariants} custom={1}>
              <AreaClosed
                data={band2}
                x={(d) => xScale(d.date) ?? 0}
                y0={(d) => yScale(d.y0) ?? 0}
                y1={(d) => yScale(d.y1) ?? 0}
                yScale={yScale}
                curve={curveMonotoneX}
                fill={mergedStyles.band2Fill}
              />
            </AnimatedElement>
          )}

          {/* Band 1 — narrowest, most opaque */}
          {isVisible('band1') && (
            <AnimatedElement animate={animate} element="g" variants={bandVariants} custom={2}>
              <AreaClosed
                data={band1}
                x={(d) => xScale(d.date) ?? 0}
                y0={(d) => yScale(d.y0) ?? 0}
                y1={(d) => yScale(d.y1) ?? 0}
                yScale={yScale}
                curve={curveMonotoneX}
                fill={mergedStyles.band1Fill}
              />
            </AnimatedElement>
          )}

          {/* Gradient area under historical line */}
          {isVisible('actual') && (
            <AreaClosed
              data={visibleHistory}
              x={xAcc}
              y={(d) => yScale(d.actual!) ?? 0}
              yScale={yScale}
              curve={curveMonotoneX}
              fill={`url(#${histGradId})`}
            />
          )}

          {/* Historical solid line */}
          {isVisible('actual') && (
            <LinePath
              data={visibleHistory}
              x={xAcc}
              y={(d) => yScale(d.actual!) ?? 0}
              curve={curveMonotoneX}
              stroke={mergedStyles.historyLine}
              strokeWidth={mergedStyles.historyLineWidth}
            />
          )}

          {/* Forecast median dashed line */}
          {isVisible('forecast') && (
            <LinePath
              data={visibleForecast}
              x={xAcc}
              y={(d) => yScale(d.median!) ?? 0}
              curve={curveMonotoneX}
              stroke={mergedStyles.medianLine}
              strokeWidth={mergedStyles.medianLineWidth}
              strokeDasharray={mergedStyles.medianLineDash}
            />
          )}

          {/* Dots on historical points */}
          {isVisible('actual') && visibleHistory.map((d, i) => (
            <circle
              key={i}
              cx={xAcc(d)}
              cy={yScale(d.actual!) ?? 0}
              r={mergedStyles.dotRadius}
              fill={mergedStyles.historyLine}
              stroke={mergedStyles.dotStroke}
              strokeWidth={mergedStyles.dotStrokeWidth}
            />
          ))}
        </g>

        {/* Forecast boundary line */}
        <line
          x1={forecastX}
          y1={-16}
          x2={forecastX}
          y2={innerHeight}
          stroke={mergedStyles.forecastDividerStroke}
          strokeWidth={mergedStyles.forecastDividerWidth}
          strokeDasharray={mergedStyles.forecastDividerDash}
        />

        {/* "FORECAST" label */}
        <text
          x={forecastX + 8}
          y={-8}
          fontSize={10}
          fill={tokens.colors.textMuted}
          fontFamily={axis.tickLabelFontFamily}
          fontWeight={500}
          letterSpacing="0.03em"
        >
          FORECAST
        </text>

        {/* Crosshair + highlight on hover — DropLine replaces manual <line> */}
        {tooltipProps.tooltipOpen && tooltipDatum && (
          <>
            <DropLine
              x={xScale(tooltipDatum.date) ?? 0}
              y={0}
              target={innerHeight}
              orientation="vertical"
              strokeDasharray="4,3"
            />
            <circle
              cx={xScale(tooltipDatum.date) ?? 0}
              cy={yScale(tooltipDatum.actual ?? tooltipDatum.median ?? 0) ?? 0}
              r={5}
              fill={mergedStyles.historyLine}
              stroke={tokens.colors.surface}
              strokeWidth={2.5}
              pointerEvents="none"
            />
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

        {/* Mouse overlay + wheel zoom */}
        <rect
          x={0}
          y={0}
          width={innerWidth}
          height={innerHeight}
          fill="transparent"
          onMouseMove={handleTooltip}
          onTouchStart={handleTooltip}
          onTouchMove={handleTooltip}
          onMouseLeave={handleMouseLeave}
        />

        {/* Axis zoom strip */}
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

      <InteractiveLegend
        items={legendItems}
        isVisible={isVisible}
        onToggle={toggleSeries}
        position="top"
        overlay
        align="end"
      />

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
              {data.label}
            </div>
            {data.actual != null && (
              <div>
                Actual:{' '}
                <strong style={{ color: mergedStyles.historyLine }}>
                  {formatValue(data.actual)}
                </strong>
              </div>
            )}
            {data.median != null && (
              <>
                <div>
                  Median:{' '}
                  <strong style={{ color: mergedStyles.medianLine }}>
                    {formatValue(data.median)}
                  </strong>
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: tokens.colors.textMuted,
                    marginTop: 4,
                    borderTop: `1px solid ${tokens.colors.borderLight}`,
                    paddingTop: 4,
                  }}
                >
                  <div>
                    68% CI: {formatValue(data.band1Low!)} –{' '}
                    {formatValue(data.band1High!)}
                  </div>
                  <div>
                    95% CI: {formatValue(data.band3Low!)} –{' '}
                    {formatValue(data.band3High!)}
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
