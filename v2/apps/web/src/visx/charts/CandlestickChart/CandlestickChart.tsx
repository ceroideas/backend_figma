import React, { useMemo } from 'react';
import { Bar } from '@visx/shape';
import { scaleBand, scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getDate, getOpen, getHigh, getLow, getClose, getVolume, resolveData } from './CandlestickChart.data';
import { createCandlestickStyles } from './CandlestickChart.styles';
import { createCandlestickChartMotion, candlestickVariants as __candlestickVariants_default, wickVariants as __wickVariants_default, volumeVariants as __volumeVariants_default } from './CandlestickChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useZoomableChart } from '@core/hooks';
import { AxisZoomStrip } from '@core/components';
import { ZoomControls } from '@core/components';
import { padDomain } from '@core/utils';

interface TooltipData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

function formatVolume(volume: number): string {
  if (volume >= 1000000) return `${(volume / 1000000).toFixed(1)}M`;
  if (volume >= 1000) return `${(volume / 1000).toFixed(1)}K`;
  return volume.toString();
}

export function CandlestickChart({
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
    createStyles: createCandlestickStyles,
    createMotion: createCandlestickChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const candlestickVariants = (motionResult?.candlestickVariants ?? __candlestickVariants_default) as typeof __candlestickVariants_default;
  const wickVariants = (motionResult?.wickVariants ?? __wickVariants_default) as typeof __wickVariants_default;
  const volumeVariants = (motionResult?.volumeVariants ?? __volumeVariants_default) as typeof __volumeVariants_default;
  const { candlestickData: __data, xDomain, yDomain, volumeDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, candle, volume } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Reserve bottom 15% for volume bars
  const volumeHeight = innerHeight * 0.15;
  const candleHeight = innerHeight - volumeHeight - 10; // 10px gap

  // Zoom support: use date timestamps as numeric domain
  const fullXDomain: [number, number] = useMemo(() => {
    const timestamps = __data.map((d) => new Date(getDate(d)).getTime());
    return [Math.min(...timestamps), Math.max(...timestamps)];
  }, [__data]);

  const { zoomDomain, isZoomed, resetZoom, handlePan, filterData, fullDomain: resolvedFullDomain, scalesRef, handleStripBrush, handleZoomWheel, zoomContainerRef, zoomIn, zoomOut } =
    useZoomableChart({ fullXDomain, innerWidth });

  // Filter data to visible range
  const displayData = useMemo(
    () => filterData(__data, (d) => new Date(getDate(d)).getTime()),
    [filterData, __data],
  );

  // Recalculate y-domain from visible candles
  const visibleYDomain = useMemo(() => {
    if (displayData.length === 0) return yDomain;
    const allPrices = displayData.flatMap((d) => [getLow(d), getHigh(d)]);
    return padDomain(Math.min(...allPrices), Math.max(...allPrices), 0.1);
  }, [displayData, yDomain]);

  // Recalculate volume domain from visible candles
  const visibleVolumeDomain = useMemo(() => {
    if (displayData.length === 0) return volumeDomain;
    const maxVol = Math.max(...displayData.map(getVolume));
    return [0, maxVol];
  }, [displayData, volumeDomain]);

  const visibleXDomain = displayData.map(getDate);

  const xScale = scaleBand({
    domain: visibleXDomain,
    range: [0, innerWidth],
    padding: 0.3,
  });

  scalesRef.current = { xScale };

  const yScale = scaleLinear({
    domain: visibleYDomain,
    range: [candleHeight, 0],
  });

  const volumeScale = scaleLinear({
    domain: visibleVolumeDomain,
    range: [volumeHeight, 0],
  });

  const candleWidth = xScale.bandwidth();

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
        numTicksX={6}
        tickFormatX={((date: string) => {
          const d = new Date(date);
          return `${d.getMonth() + 1}/${d.getDate()}`;
        }) as (v: unknown) => string}
        tickFormatY={((v: unknown) => formatPrice(Number(v))) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
          {/* Candlesticks */}
          {displayData.map((d, i) => {
            const x = xScale(getDate(d)) ?? 0;
            const centerX = x + candleWidth / 2;

            const open = getOpen(d);
            const close = getClose(d);
            const high = getHigh(d);
            const low = getLow(d);

            const isBullish = close > open;
            const fill = isBullish ? candle.bullish : candle.bearish;

            const yHigh = yScale(high) ?? 0;
            const yLow = yScale(low) ?? 0;
            const yOpen = yScale(open) ?? 0;
            const yClose = yScale(close) ?? 0;

            const bodyTop = Math.min(yOpen, yClose);
            const bodyBottom = Math.max(yOpen, yClose);
            const bodyHeight = bodyBottom - bodyTop;

            const isHovered = hoveredIndex === i;

            return (
              <g key={`candle-${uid}-${i}`}>
                {/* Wick (high-low line) */}
                <AnimatedElement
                  animate={animate}
                  element="line"
                  x1={centerX}
                  y1={yHigh}
                  x2={centerX}
                  y2={yLow}
                  stroke={fill}
                  strokeWidth={candle.wickWidth}
                  opacity={isHovered ? 1 : candle.opacity}
                  variants={wickVariants}
                  custom={i}
                />

                {/* Body (open-close rect) */}
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={x}
                  y={bodyTop}
                  width={candleWidth}
                  height={Math.max(bodyHeight, 1)}
                  rx={candle.borderRadius}
                  fill={fill}
                  opacity={isHovered ? 1 : candle.opacity}
                  variants={candlestickVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, {
                      date: getDate(d),
                      open,
                      high,
                      low,
                      close,
                      volume: getVolume(d),
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
              </g>
            );
          })}

          {/* Volume bars at bottom */}
          <Group top={candleHeight + 10}>
            {displayData.map((d, i) => {
              const x = xScale(getDate(d)) ?? 0;
              const vol = getVolume(d);
              const volBarHeight = volumeHeight - (volumeScale(vol) ?? 0);
              const y = volumeHeight - volBarHeight;

              const isBullish = getClose(d) > getOpen(d);
              const fill = isBullish ? candle.bullish : candle.bearish;

              return (
                <AnimatedElement
                  key={`volume-${uid}-${i}`}
                  animate={animate}
                  element="rect"
                  x={x}
                  y={y}
                  width={candleWidth}
                  height={volBarHeight}
                  fill={fill}
                  opacity={volume.opacity}
                  variants={volumeVariants}
                  custom={i}
                />
              );
            })}
          </Group>

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                if (typeof v === 'string') {
                  const bandX = xScale(v);
                  return bandX != null ? bandX + candleWidth / 2 : null;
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.date}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
              <div>
                <div>
                  <span style={{ color: tokens.colors.textMuted }}>Open:</span> {formatPrice(data.open)}
                </div>
                <div>
                  <span style={{ color: tokens.colors.textMuted }}>High:</span> {formatPrice(data.high)}
                </div>
                <div>
                  <span style={{ color: tokens.colors.textMuted }}>Low:</span> {formatPrice(data.low)}
                </div>
                <div>
                  <span style={{ color: tokens.colors.textMuted }}>Close:</span> {formatPrice(data.close)}
                </div>
                <div>
                  <span style={{ color: tokens.colors.textMuted }}>Volume:</span> {formatVolume(data.volume)}
                </div>
              </div>
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
