import React, { useCallback } from 'react';
import { AreaClosed, LinePath } from '@visx/shape';
import { curveLinear } from '@visx/curve';
import { scaleLinear } from '@visx/scale';
import { motion } from 'framer-motion';
import { useChartSetup, useChartTooltip, useSeriesToggle, useChartLegend, useZoomableChart } from '@core/hooks';
import { CartesianFrame, ChartTooltip, AnimatedElement, InteractiveLegend, ZoomControls, AxisZoomStrip } from '@core/components';
import type { LegendItem } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { createValueFormatter } from '@core/utils';
import { useChartInView } from '@core/motion';
import { resolveData } from './ConfidenceBandChart.data';
import type { ConfidenceBandDatum } from './ConfidenceBandChart.data';
import { createConfidenceBandStyles } from './ConfidenceBandChart.styles';
import { createConfidenceBandMotion, dotVariants as __dotVariants_default, clipTransition as __clipTransition_default, bandVariants as __bandVariants_default } from './ConfidenceBandChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface CBTooltipData {
  x: number;
  y: number;
  yHat: number;
}

export function ConfidenceBandChart({
  width, height, animate = true,
  annotations, editorActive, selectedAnnotationId, onAnnotationSelect,
  styleOverrides, motionOverrides, externalData,
}: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createConfidenceBandStyles,
    createMotion: createConfidenceBandMotion,
    styleOverrides,
    motionOverrides,
  });
  const inView = useChartInView();
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const clipTransition = (motionResult?.clipTransition ?? __clipTransition_default) as typeof __clipTransition_default;
  const bandVariants = (motionResult?.bandVariants ?? __bandVariants_default) as typeof __bandVariants_default;

  const __ds = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, dot, line, ciBand, piBand, crosshair } = mergedStyles;

  const seriesKeys = ['data', 'ci', 'pi'] as const;
  const { isVisible, toggleSeries } = useSeriesToggle(seriesKeys);

  const legendItems: LegendItem[] = [
    { key: 'data', label: 'Data', color: dot.fill, shape: 'circle' },
    { key: 'ci', label: '95% CI', color: ciBand.fill, shape: 'square' },
    { key: 'pi', label: '95% PI', color: piBand.fill, shape: 'square' },
  ];

  const { chartWidth, chartHeight } = useChartLegend({ width, height, position: 'top', overlay: true });

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<CBTooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const clipId = `cb-clip-${uid}`;

  const fullXDomain: [number, number] = __ds.xDomain;
  const { zoomDomain, isZoomed, resetZoom, handlePan, filterData, fullDomain: resolvedFullDomain, handleStripBrush, zoomContainerRef, scalesRef, zoomIn, zoomOut, handleZoomWheel } = useZoomableChart({ fullXDomain, innerWidth });

  const zoomedXDomain = zoomDomain ?? __ds.xDomain;
  const xScale = scaleLinear({ domain: zoomedXDomain, range: [0, innerWidth], nice: true });
  const yScale = scaleLinear({ domain: __ds.yDomain, range: [innerHeight, 0], nice: true });
  scalesRef.current = { xScale, yScale };

  const visibleData = filterData(__ds.data, (d) => d.x);
  const visibleBands = __ds.bands.filter(b => {
    const [lo, hi] = zoomedXDomain;
    return b.x >= lo && b.x <= hi;
  });

  const formatX = React.useMemo(
    () => createValueFormatter(__ds.xDomain[1], { prefix: '$', suffix: 'K' }),
    [__ds.xDomain],
  );
  const formatY = React.useMemo(
    () => createValueFormatter(__ds.yDomain[1], { prefix: '$', suffix: 'K' }),
    [__ds.yDomain],
  );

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
      let nearest: ConfidenceBandDatum | null = null;
      let minDist = Infinity;
      let nearestIdx = 0;
      for (let i = 0; i < visibleData.length; i++) {
        const d = visibleData[i];
        const dist = Math.abs(d.x - x0);
        if (dist < minDist) {
          minDist = dist;
          nearest = d;
          nearestIdx = i;
        }
      }
      if (nearest) {
        const yHat = __ds.regression.slope * nearest.x + __ds.regression.intercept;
        handleMouseMove(event as React.MouseEvent<SVGRectElement>, nearestIdx, {
          x: nearest.x,
          y: nearest.y,
          yHat,
        });
      }
    },
    [xScale, margin.left, handleMouseMove, visibleData, __ds.regression],
  );

  const tooltipDatum = tooltipProps.tooltipData;

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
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
        numTicksX={6}
        numTicksY={6}
        showGridColumns
        tickFormatX={formatX as (v: unknown) => string}
        tickFormatY={formatY as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
        <defs>
          <clipPath id={clipId}>
            {animate ? (
              <motion.rect
                x={0} y={0}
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
          {/* PI band — widest, lightest */}
          {isVisible('pi') && (
            <motion.g
              variants={animate ? bandVariants : undefined}
              initial={animate ? 'hidden' : undefined}
              animate={animate && inView ? 'visible' : undefined}
              custom={0}
            >
              <AreaClosed
                data={visibleBands}
                x={(d) => xScale(d.x) ?? 0}
                y0={(d) => yScale(d.piLow) ?? 0}
                y1={(d) => yScale(d.piHigh) ?? 0}
                yScale={yScale}
                curve={curveLinear}
                fill={piBand.fill}
              />
            </motion.g>
          )}

          {/* CI band — narrower, darker */}
          {isVisible('ci') && (
            <motion.g
              variants={animate ? bandVariants : undefined}
              initial={animate ? 'hidden' : undefined}
              animate={animate && inView ? 'visible' : undefined}
              custom={1}
            >
              <AreaClosed
                data={visibleBands}
                x={(d) => xScale(d.x) ?? 0}
                y0={(d) => yScale(d.ciLow) ?? 0}
                y1={(d) => yScale(d.ciHigh) ?? 0}
                yScale={yScale}
                curve={curveLinear}
                fill={ciBand.fill}
              />
            </motion.g>
          )}

          {/* Regression line */}
          <LinePath
            data={visibleBands}
            x={(d) => xScale(d.x) ?? 0}
            y={(d) => yScale(d.yHat) ?? 0}
            curve={curveLinear}
            stroke={line.stroke}
            strokeWidth={line.strokeWidth}
          />

          {/* Scatter dots */}
          {isVisible('data') && visibleData.map((d, i) => (
            <AnimatedElement
              key={`dot-${uid}-${i}`}
              animate={animate}
              element="circle"
              cx={xScale(d.x) ?? 0}
              cy={yScale(d.y) ?? 0}
              r={dot.radius}
              fill={dot.fill}
              fillOpacity={dot.opacity}
              stroke={dot.stroke}
              strokeWidth={dot.strokeWidth}
              variants={dotVariants}
              custom={i}
              style={{ cursor: 'pointer' }}
              onMouseMove={(e: React.MouseEvent<SVGCircleElement>) => {
                const yHat = __ds.regression.slope * d.x + __ds.regression.intercept;
                handleMouseMove(e, i, { x: d.x, y: d.y, yHat });
              }}
              onMouseLeave={handleMouseLeave}
            />
          ))}
        </g>

        {/* Crosshair on hover */}
        {tooltipProps.tooltipOpen && tooltipDatum && (
          <>
            <line
              x1={xScale(tooltipDatum.x) ?? 0} y1={0}
              x2={xScale(tooltipDatum.x) ?? 0} y2={innerHeight}
              stroke={crosshair.stroke} strokeWidth={crosshair.strokeWidth}
              strokeDasharray={crosshair.strokeDasharray} pointerEvents="none"
            />
            <line
              x1={0} y1={yScale(tooltipDatum.y) ?? 0}
              x2={innerWidth} y2={yScale(tooltipDatum.y) ?? 0}
              stroke={crosshair.stroke} strokeWidth={crosshair.strokeWidth}
              strokeDasharray={crosshair.strokeDasharray} pointerEvents="none"
            />
            <circle
              cx={xScale(tooltipDatum.x) ?? 0}
              cy={yScale(tooltipDatum.y) ?? 0}
              r={6} fill={dot.fill} stroke={tokens.colors.surface} strokeWidth={2.5}
              pointerEvents="none"
            />
          </>
        )}

        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'cartesian',
            innerWidth, innerHeight,
            resolveX: (v) => xScale(v as number) ?? null,
            resolveY: (v) => yScale(v as number) ?? null,
          };
          return (
            <AnnotationLayer
              annotations={annotations} resolver={resolver}
              animate={animate} editorActive={editorActive}
              selectedId={selectedAnnotationId} onSelect={onAnnotationSelect}
            />
          );
        })()}

        {/* Mouse overlay + wheel zoom */}
        <rect
          x={0} y={0} width={innerWidth} height={innerHeight}
          fill="transparent" pointerEvents="all"
          onMouseMove={handleTooltip}
          onTouchStart={handleTooltip}
          onTouchMove={handleTooltip}
          onMouseLeave={handleMouseLeave}
          onWheel={handleZoomWheel}
        />

        {resolvedFullDomain && (
          <AxisZoomStrip
            innerWidth={innerWidth} innerHeight={innerHeight}
            zoomDomain={zoomDomain} fullDomain={resolvedFullDomain}
            onBrushEnd={handleStripBrush} onPan={handlePan} onReset={resetZoom}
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

      <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Ad Spend: {formatX(data.x)}</div>
            <div>Actual Revenue: <strong>{formatY(data.y)}</strong></div>
            <div style={{ color: tokens.colors.textMuted, fontSize: 11, marginTop: 4 }}>
              Predicted: {formatY(data.yHat)}
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
