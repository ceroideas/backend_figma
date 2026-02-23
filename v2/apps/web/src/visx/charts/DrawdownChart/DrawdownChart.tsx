import React from 'react';
import { AreaClosed, LinePath, Bar } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scaleTime, scaleLinear } from '@visx/scale';
import { localPoint } from '@visx/event';
import { bisector } from '@visx/vendor/d3-array';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { useZoomableChart } from '@core/hooks';
import { ZoomControls } from '@core/components';
import { AxisZoomStrip } from '@core/components';
import { getDate, getDrawdown, resolveData } from './DrawdownChart.data';
import type { DrawdownDatum } from './DrawdownChart.data';
import { createDrawdownStyles } from './DrawdownChart.styles';
import { createDrawdownChartMotion, clipTransition as __clipTransition_default } from './DrawdownChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

const bisectDate = bisector<DrawdownDatum, Date>((d) => d.date).left;

export function DrawdownChart({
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
    createStyles: createDrawdownStyles,
    createMotion: createDrawdownChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const { drawdownData: __data, maxDrawdownPoint, xDomain, yDomain, maxDrawdownZoneData } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const clipTransition = motionResult?.clipTransition ?? __clipTransition_default;
  const clipId = `drawdown-clip-${uid}`;
  const { margin, axis, grid, area, maxZone, annotation, zeroLine } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Zoom support — time-series chart with continuous x-axis
  const fullXDomain: [number, number] = [xDomain[0].getTime(), xDomain[1].getTime()];
  const zoom = useZoomableChart({ fullXDomain, innerWidth });
  const visibleData = zoom.filterData(__data, (d) => getDate(d).getTime());

  const xScale = scaleTime({
    domain: zoom.zoomDomain ? [new Date(zoom.zoomDomain[0]), new Date(zoom.zoomDomain[1])] : xDomain,
    range: [0, innerWidth],
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
  });

  zoom.scalesRef.current = { xScale: xScale as any };

  // Tooltip
  const { handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ datum: DrawdownDatum; index: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  // Overlay mouse handler — find nearest data point
  const handleOverlayMove = React.useCallback(
    (event: React.MouseEvent<SVGRectElement> | React.TouchEvent<SVGRectElement>) => {
      const point = localPoint(event);
      if (!point) return;
      const x0 = xScale.invert(point.x - margin.left);
      const idx = bisectDate(visibleData, x0, 1);
      const d0 = visibleData[idx - 1];
      const d1 = visibleData[idx];
      if (!d0) return;
      const datum = d1 && x0.getTime() - d0.date.getTime() > d1.date.getTime() - x0.getTime() ? d1 : d0;
      const actualIdx = __data.indexOf(datum);
      handleMouseMove(event, actualIdx, { datum, index: actualIdx });
    },
    [xScale, margin.left, visibleData, __data, handleMouseMove],
  );

  // Max drawdown annotation position
  const maxDdX = xScale(getDate(maxDrawdownPoint)) ?? 0;
  const maxDdY = yScale(getDrawdown(maxDrawdownPoint)) ?? 0;
  const maxDdLabel = `Max: ${getDrawdown(maxDrawdownPoint).toFixed(1)}%`;

  // Filter maxDrawdownZoneData for visible range
  const visibleZoneData = zoom.filterData(maxDrawdownZoneData, (d) => getDate(d).getTime());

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
        svgRef={zoom.zoomContainerRef as React.Ref<SVGSVGElement>}
        numTicksX={6}
        tickFormatX={((v: unknown) => {
          const d = v as Date;
          return d.toLocaleDateString('en', { month: 'short', year: '2-digit' });
        }) as (v: unknown) => string}
        tickFormatY={((v: unknown) => `${Number(v).toFixed(0)}%`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
        <defs>
          <clipPath id={clipId}>
            <AnimatedElement
              animate={animate}
              element="rect"
              x={0}
              y={0}
              height={innerHeight + margin.top + margin.bottom}
              width={innerWidth + margin.right}
              transition={clipTransition}
            />
          </clipPath>
        </defs>

          {/* Zero line at top */}
          <line
            x1={0}
            y1={yScale(0)}
            x2={innerWidth}
            y2={yScale(0)}
            stroke={zeroLine.stroke}
            strokeWidth={zeroLine.strokeWidth}
          />

          <g clipPath={`url(#${clipId})`}>
            {/* Main drawdown area */}
            <AreaClosed
              data={visibleData}
              x={(d) => xScale(getDate(d)) ?? 0}
              y={(d) => yScale(getDrawdown(d)) ?? 0}
              yScale={yScale}
              curve={curveMonotoneX}
              fill={area.fillColor}
              fillOpacity={area.fillOpacity}
            />

            {/* Max drawdown zone with darker fill */}
            {visibleZoneData.length > 1 && (
              <AreaClosed
                data={visibleZoneData}
                x={(d) => xScale(getDate(d)) ?? 0}
                y={(d) => yScale(getDrawdown(d)) ?? 0}
                yScale={yScale}
                curve={curveMonotoneX}
                fill={maxZone.fillColor}
                fillOpacity={maxZone.fillOpacity}
              />
            )}

            {/* Drawdown line */}
            <LinePath
              data={visibleData}
              x={(d) => xScale(getDate(d)) ?? 0}
              y={(d) => yScale(getDrawdown(d)) ?? 0}
              curve={curveMonotoneX}
              stroke={area.lineColor}
              strokeWidth={area.lineWidth}
            />
          </g>

          {/* Max drawdown annotation */}
          <circle
            cx={maxDdX}
            cy={maxDdY}
            r={annotation.dotRadius}
            fill={annotation.dotColor}
            stroke={annotation.labelBg}
            strokeWidth={2}
          />
          <rect
            x={maxDdX + 8}
            y={maxDdY - 10}
            width={annotation.fontSize * maxDdLabel.length * 0.55 + 12}
            height={20}
            rx={3}
            fill={annotation.labelBg}
            stroke={annotation.dotColor}
            strokeWidth={1}
            opacity={0.95}
          />
          <text
            x={maxDdX + 14}
            y={maxDdY + 4}
            fontSize={annotation.fontSize}
            fontFamily={annotation.fontFamily}
            fill={annotation.labelColor}
            fontWeight={600}
          >
            {maxDdLabel}
          </text>

          {/* Tooltip crosshair */}
          {tooltipProps.tooltipOpen && tooltipProps.tooltipData && (() => {
            const d = tooltipProps.tooltipData.datum;
            const cx = xScale(getDate(d)) ?? 0;
            const cy = yScale(getDrawdown(d)) ?? 0;
            return (
              <>
                <line x1={cx} y1={0} x2={cx} y2={innerHeight} stroke={tokens.colors.textMuted} strokeWidth={1} strokeDasharray="4,3" pointerEvents="none" />
                <circle cx={cx} cy={cy} r={4} fill={area.lineColor} stroke={tokens.colors.surface} strokeWidth={2} pointerEvents="none" />
              </>
            );
          })()}

          {/* Transparent overlay for tooltip hit-testing */}
          <Bar
            x={0}
            y={0}
            width={innerWidth}
            height={innerHeight}
            fill="transparent"
            onMouseMove={handleOverlayMove}
            onMouseLeave={handleMouseLeave}
            onTouchMove={handleOverlayMove}
            onTouchEnd={handleMouseLeave}
            onWheel={zoom.handleZoomWheel}
          />

          {/* Zoom strip */}
          <AxisZoomStrip
            innerWidth={innerWidth}
            innerHeight={innerHeight}
            zoomDomain={zoom.zoomDomain}
            fullDomain={zoom.fullDomain!}
            onBrushEnd={zoom.handleStripBrush}
            onPan={zoom.handlePan}
            onReset={zoom.resetZoom}
          />

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                if (typeof v === 'number') return xScale(new Date(v)) ?? null;
                const parsed = new Date(String(v));
                return isNaN(parsed.getTime()) ? null : xScale(parsed) ?? null;
              },
              resolveY: (v) => yScale(v as number) ?? null,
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.datum.label}</div>
            <div>Drawdown: {data.datum.drawdown.toFixed(2)}%</div>
            {data.datum.isMaxDrawdown && (
              <div style={{ color: tokens.colors.negative, fontWeight: 600, marginTop: 2 }}>Max Drawdown</div>
            )}
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
