import React, { useCallback } from 'react';
import { AreaClosed, LinePath } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scaleTime, scaleLinear } from '@visx/scale';
import { LinearGradient } from '@visx/gradient';
import { motion } from 'framer-motion';
import { getX, getY, resolveData } from './AreaChart.data';
import type { AreaDatum } from './AreaChart.data';
import { createAreaStyles } from './AreaChart.styles';
import { createAreaChartMotion, clipTransition as __clipTransition_default, clipVariants as __clipVariants_default } from './AreaChart.motion';
import { createDateFormatter, createValueFormatter } from '@core/utils';
import { useChartInView } from '@core/motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { bisector } from 'd3-array';
import { useZoomableChart } from '@core/hooks';
import { AxisZoomStrip } from '@core/components';
import { ZoomControls } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';

const bisectDate = bisector<AreaDatum, Date>((d) => d.date).left;

export function AreaChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createAreaStyles,
    createMotion: createAreaChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const inView = useChartInView();
  const clipTransition = (motionResult?.clipTransition ?? __clipTransition_default) as typeof __clipTransition_default;
  const clipVariants = (motionResult?.clipVariants ?? __clipVariants_default) as typeof __clipVariants_default;
  const { areaData: __data, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const formatDate = React.useMemo(
    () => createDateFormatter(__data.map(d => getX(d))),
    [__data],
  );
  const formatYValue = React.useMemo(
    () => createValueFormatter(yDomain[1], { prefix: '$' }),
    [yDomain],
  );
  const clipId = `area-clip-${uid}`;
  const gradientId = `area-grad-${uid}`;
  const { margin, axis, grid } = mergedStyles;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<AreaDatum>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const fullXDomain: [number, number] = [xDomain[0].getTime(), xDomain[1].getTime()];

  const { zoomDomain, isZoomed, resetZoom, handlePan, filterData, fullDomain: resolvedFullDomain, handleStripBrush, handleZoomWheel, zoomContainerRef, scalesRef, zoomIn, zoomOut } = useZoomableChart({ fullXDomain, innerWidth });

  const zoomedXDomain = zoomDomain ? [new Date(zoomDomain[0]), new Date(zoomDomain[1])] : xDomain;
  const xScale = scaleTime({ domain: zoomedXDomain, range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: yDomain, range: [innerHeight, 0], nice: true });
  scalesRef.current = { xScale };

  const tickCount = Math.max(2, Math.floor(innerWidth / 80));

  const displayData = filterData(__data, (d) => getX(d).getTime());

  const handleTooltip = useCallback((event: React.TouchEvent<SVGRectElement> | React.MouseEvent<SVGRectElement>) => {
    // Bisect to find nearest data point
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
    const index = bisectDate(displayData, x0, 1);
    const d0 = displayData[index - 1];
    const d1 = displayData[index];
    let datum = d0;
    if (d1 && getX(d1)) {
      datum = x0.valueOf() - getX(d0).valueOf() > getX(d1).valueOf() - x0.valueOf() ? d1 : d0;
    }
    if (!datum) return;
    const bisectedIndex = d1 && datum === d1 ? index : index - 1;
    handleMouseMove(event as React.MouseEvent<SVGRectElement>, bisectedIndex, datum);
  }, [displayData, xScale, margin.left, handleMouseMove]);

  // Get the hovered datum from tooltipProps for crosshair rendering
  const tooltipDatum = tooltipProps.tooltipData;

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
        svgRef={zoomContainerRef as React.Ref<SVGSVGElement>}
        numTicksX={tickCount}
        tickFormatX={formatDate as (v: unknown) => string}
        tickFormatY={formatYValue as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
          <LinearGradient
            id={gradientId}
            from={mergedStyles.gradientFrom}
            to={mergedStyles.gradientTo}
            fromOpacity={mergedStyles.gradientFromOpacity}
            toOpacity={mergedStyles.gradientToOpacity}
          />
          <defs>
            <clipPath id={clipId}>
              {animate ? (
                <motion.rect
                  x={0}
                  y={0}
                  height={innerHeight + margin.top}
                  variants={clipVariants}
                  initial="hidden"
                  animate={inView ? 'visible' : 'hidden'}
                  transition={clipTransition}
                  style={{ width: innerWidth + margin.right }}
                />
              ) : (
                <rect x={0} y={0} width={innerWidth + margin.right} height={innerHeight + margin.top} />
              )}
            </clipPath>
          </defs>
          <g clipPath={`url(#${clipId})`}>
            <AreaClosed
              data={displayData}
              x={(d) => xScale(getX(d)) ?? 0}
              y={(d) => yScale(getY(d)) ?? 0}
              yScale={yScale}
              curve={curveMonotoneX}
              fill={`url(#${gradientId})`}
            />
            <LinePath
              data={displayData}
              x={(d) => xScale(getX(d)) ?? 0}
              y={(d) => yScale(getY(d)) ?? 0}
              curve={curveMonotoneX}
              stroke={mergedStyles.lineColor}
              strokeWidth={mergedStyles.lineWidth}
            />
          </g>

          {/* Tooltip crosshair and highlighted dot */}
          {tooltipProps.tooltipOpen && tooltipDatum && (
            <>
              <line
                x1={xScale(getX(tooltipDatum))}
                x2={xScale(getX(tooltipDatum))}
                y1={0}
                y2={innerHeight}
                stroke={mergedStyles.lineColor}
                strokeWidth={1}
                strokeDasharray="4,4"
                strokeOpacity={0.5}
                pointerEvents="none"
              />
              <circle
                cx={xScale(getX(tooltipDatum))}
                cy={yScale(getY(tooltipDatum))}
                r={6}
                fill={mergedStyles.lineColor}
                stroke={tokens.colors.surface}
                strokeWidth={2}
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
                return xScale(new Date(v)) ?? null;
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

          {/* Transparent overlay for tooltip + wheel zoom */}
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
              {getX(data).toLocaleDateString('en', { month: 'short', year: 'numeric' })}
            </div>
            <div>
              Value: <strong>{formatYValue(getY(data))}</strong>
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
