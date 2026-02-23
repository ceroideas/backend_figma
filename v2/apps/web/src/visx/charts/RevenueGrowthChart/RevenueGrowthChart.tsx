import React from 'react';
import { AreaClosed, LinePath, Bar } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scaleTime, scaleLog } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, CartesianFrame, AnimatedElement } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { InteractiveLegend } from '@core/components';
import type { LegendItem } from '@core/components';
import { useZoomableChart } from '@core/hooks';
import { AxisZoomStrip } from '@core/components';
import { ZoomControls } from '@core/components';
import { resolveData, getDate, getValue } from './RevenueGrowthChart.data';
import type { SeriesKey, RevenueGrowthDatum, TrendLine, ConfidenceBand } from './RevenueGrowthChart.data';
import { createRevenueGrowthStyles } from './RevenueGrowthChart.styles';
import {
  createRevenueGrowthMotion,
  dotVariants as __dotVariants_default,
  bandVariants as __bandVariants_default,
  pathVariants as __pathVariants_default,
  annotationVariants as __annotationVariants_default,
} from './RevenueGrowthChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { seriesPalette } from '@core/theme';
import { bisector } from 'd3-array';

const bisectDate = bisector<RevenueGrowthDatum, Date>((d) => d.date).left;

/* ── Helpers ──────────────────────────────────────────────────── */

function formatRevenue(val: number): string {
  if (val >= 1e12) return `$${(val / 1e12).toFixed(0)}T`;
  if (val >= 1e9) return `$${(val / 1e9).toFixed(val >= 10e9 ? 0 : 1)}B`;
  if (val >= 1e6) return `$${(val / 1e6).toFixed(0)}M`;
  return `$${val.toLocaleString()}`;
}

function expTrendAt(trend: TrendLine, date: Date): number {
  const yearsElapsed = (date.getTime() - trend.startDate.getTime()) / (365.25 * 24 * 3600 * 1000);
  return trend.startValue * Math.pow(trend.growthPerYear, yearsElapsed);
}

interface TooltipDatum {
  date: Date;
  values: Record<string, number>;
}

/* ── Component ────────────────────────────────────────────────── */

export function RevenueGrowthChart({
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
  /* 1. Setup */
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createRevenueGrowthStyles,
    createMotion: createRevenueGrowthMotion,
    styleOverrides,
    motionOverrides,
  });
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const bandVariants = (motionResult?.bandVariants ?? __bandVariants_default) as typeof __bandVariants_default;
  const pathVariants = (motionResult?.pathVariants ?? __pathVariants_default) as typeof __pathVariants_default;
  const annotationVariants = (motionResult?.annotationVariants ?? __annotationVariants_default) as typeof __annotationVariants_default;

  /* 2. Data */
  const resolved = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { seriesKeys: __keys, seriesData, xDomain, yDomain, trendLines, confidenceBands } = resolved;

  /* 3. Series toggle + legend */
  const { isVisible, visibleKeys, toggleSeries } = useSeriesToggle(__keys);

  const ss = (key: string, idx?: number) => {
    const s = mergedStyles.series[key];
    if (s) return s;
    const i = idx ?? __keys.indexOf(key as SeriesKey);
    return { label: key, color: seriesPalette[i % seriesPalette.length], bandColor: seriesPalette[i % seriesPalette.length] };
  };

  const legendItems: LegendItem[] = __keys.map((key, i) => ({
    key,
    label: ss(key, i).label,
    color: ss(key, i).color,
  }));

  /* 4. Tooltip */
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipDatum, string>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  /* 5. Layout */
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });
  const { margin, axis, grid } = mergedStyles;
  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  /* 6. Zoom */
  const fullXDomain: [number, number] = [xDomain[0].getTime(), xDomain[1].getTime()];
  const { zoomDomain, isZoomed, resetZoom, handlePan, filterData, fullDomain: resolvedFullDomain, handleStripBrush, handleZoomWheel, zoomContainerRef, scalesRef, zoomIn, zoomOut } =
    useZoomableChart({ fullXDomain, innerWidth });

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  /* 7. Scales */
  const zoomedXDomain = zoomDomain ? [new Date(zoomDomain[0]), new Date(zoomDomain[1])] : xDomain;
  const xScale = scaleTime({ domain: zoomedXDomain, range: [0, innerWidth] });
  const yScale = scaleLog({ domain: yDomain, range: [innerHeight, 0], base: 10 });

  scalesRef.current = { xScale };
  const tickCount = Math.max(2, Math.floor(innerWidth / 100));

  /* Log-scale Y ticks: $1B, $10B, $100B, $1T */
  const logTicks = [1e9, 10e9, 100e9, 1e12].filter((v) => v >= yDomain[0] && v <= yDomain[1]);

  /* ── Trend line path generator ─ */
  function trendPath(trend: TrendLine): string {
    const steps = 60;
    const start = Math.max(trend.startDate.getTime(), xScale.domain()[0].getTime());
    const end = Math.min(trend.endDate.getTime(), xScale.domain()[1].getTime());
    if (start >= end) return '';
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = start + ((end - start) * i) / steps;
      const d = new Date(t);
      const val = expTrendAt(trend, d);
      if (val < yDomain[0] || val > yDomain[1]) continue;
      const x = xScale(d);
      const y = yScale(val);
      pts.push(`${i === 0 || pts.length === 0 ? 'M' : 'L'}${x},${y}`);
    }
    return pts.join(' ');
  }

  /* ── Tooltip handler ── */
  const handleTooltip = (event: React.TouchEvent<SVGRectElement> | React.MouseEvent<SVGRectElement>) => {
    const svgEvent = event as React.MouseEvent<SVGRectElement>;
    const rect = svgEvent.currentTarget.getBoundingClientRect();
    const chartX = (svgEvent.clientX ?? (event as React.TouchEvent<SVGRectElement>).touches?.[0]?.clientX ?? 0) - rect.left;
    const x0 = xScale.invert(chartX);

    const refKey = __keys[0];
    const refData = seriesData[refKey];
    if (!refData || refData.length === 0) return;
    const index = bisectDate(refData, x0, 1);
    const d0 = refData[index - 1];
    const d1 = refData[index];
    let nearestIndex = index - 1;
    if (d1 && d0) {
      nearestIndex = x0.valueOf() - getDate(d0).valueOf() > getDate(d1).valueOf() - x0.valueOf() ? index : index - 1;
    }
    nearestIndex = Math.max(0, Math.min(nearestIndex, refData.length - 1));

    const date = getDate(refData[nearestIndex]);
    const values: Record<string, number> = {};
    for (const key of __keys) {
      const sd = seriesData[key];
      // Find closest point to this date in this series
      const idx = bisectDate(sd, date, 1);
      const clamped = Math.max(0, Math.min(idx, sd.length - 1));
      values[key] = getValue(sd[clamped]);
    }

    handleMouseMove(svgEvent, String(nearestIndex), { date, values });
  };

  /* ── Growth annotation positions ── */
  function annotationPos(trend: TrendLine): { x: number; y: number } | null {
    // Place label at ~40% along the trend line
    const mid = new Date(trend.startDate.getTime() + (trend.endDate.getTime() - trend.startDate.getTime()) * 0.4);
    const val = expTrendAt(trend, mid);
    if (val < yDomain[0] || val > yDomain[1]) return null;
    return { x: xScale(mid), y: yScale(val) };
  }

  /* ── Render ─────────────────────────────────────────────────── */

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
          tickValuesY={logTicks}
          tickFormatY={(v) => formatRevenue(v as number)}
          onLabelTooltip={onLabelTooltip}
        >
            {/* Y-axis title */}
            <text
              x={-margin.left + 4}
              y={-12}
              fontSize={mergedStyles.yAxisTitle.fontSize}
              fontWeight={mergedStyles.yAxisTitle.fontWeight}
              fill={mergedStyles.yAxisTitle.color}
              fontFamily={axis.tickLabelFontFamily}
            >
              {mergedStyles.yAxisTitle.text}
            </text>

            {/* Confidence bands */}
            {confidenceBands.map((band, bandIdx) => {
              const key = band.series;
              if (!isVisible(key)) return null;
              const color = ss(key).bandColor;
              return (
                <AnimatedElement
                  key={`band-${uid}-${key}`}
                  animate={animate}
                  element="path"
                  variants={bandVariants}
                  custom={bandIdx}
                  d={(() => {
                    const pts = band.data.filter(
                      (p) => p.upper >= yDomain[0] && p.lower <= yDomain[1],
                    );
                    if (pts.length === 0) return '';
                    const upper = pts.map((p) => `${xScale(p.date)},${yScale(Math.min(p.upper, yDomain[1]))}`);
                    const lower = pts
                      .slice()
                      .reverse()
                      .map((p) => `${xScale(p.date)},${yScale(Math.max(p.lower, yDomain[0]))}`);
                    return `M${upper.join('L')}L${lower.join('L')}Z`;
                  })()}
                  fill={color}
                  fillOpacity={mergedStyles.band.opacity}
                />
              );
            })}

            {/* Trend lines (dashed) */}
            {trendLines.map((trend, tIdx) => {
              if (!isVisible(trend.series)) return null;
              const color = ss(trend.series).color;
              const d = trendPath(trend);
              if (!d) return null;
              return (
                <AnimatedElement
                  key={`trend-${uid}-${trend.series}`}
                  animate={animate}
                  element="path"
                  variants={pathVariants}
                  custom={tIdx}
                  d={d}
                  fill="none"
                  stroke={color}
                  strokeWidth={mergedStyles.trendLine.strokeWidth}
                  strokeDasharray={mergedStyles.trendLine.dashArray}
                  strokeOpacity={0.8}
                />
              );
            })}

            {/* Data points (scatter) */}
            {__keys
              .filter((k): k is SeriesKey => isVisible(k))
              .map((key) => {
                const data = filterData(seriesData[key], (d) => getDate(d).getTime());
                const color = ss(key).color;
                return data.map((d, i) => {
                  const cx = xScale(getDate(d));
                  const val = getValue(d);
                  if (val < yDomain[0] || val > yDomain[1]) return null;
                  const cy = yScale(val);
                  const globalIdx = `${key}-${i}`;
                  const isHovered = hoveredKey === globalIdx;
                  return (
                    <AnimatedElement
                      key={`dot-${uid}-${key}-${i}`}
                      animate={animate}
                      element="circle"
                      variants={dotVariants}
                      custom={i}
                      cx={cx}
                      cy={cy}
                      r={isHovered ? mergedStyles.dot.hoverRadius : mergedStyles.dot.radius}
                      fill={color}
                      fillOpacity={0.7}
                      stroke={tokens.colors.surface}
                      strokeWidth={mergedStyles.dot.strokeWidth}
                      style={{ cursor: 'pointer' }}
                    />
                  );
                });
              })}

            {/* Growth rate annotations */}
            {trendLines.map((trend, tIdx) => {
              if (!isVisible(trend.series)) return null;
              const pos = annotationPos(trend);
              if (!pos) return null;
              const offsetY = trend.series === 'OpenAI' ? -18 : 22;
              return (
                <AnimatedElement
                  key={`annot-${uid}-${trend.series}`}
                  animate={animate}
                  element="text"
                  variants={annotationVariants}
                  custom={tIdx}
                  x={pos.x}
                  y={pos.y + offsetY}
                  textAnchor="middle"
                  fontSize={mergedStyles.annotation.fontSize}
                  fontWeight={mergedStyles.annotation.fontWeight}
                  fill={mergedStyles.annotation.color}
                  fontFamily={axis.tickLabelFontFamily}
                  pointerEvents="none"
                >
                  {trend.growthLabel}
                </AnimatedElement>
              );
            })}

            {/* Annotations (user-defined) */}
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

            {/* Tooltip crosshair */}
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
                  strokeOpacity={0.5}
                  pointerEvents="none"
                />
                {__keys.filter((k): k is SeriesKey => isVisible(k)).map((key) => {
                  const val = tooltipProps.tooltipData!.values[key];
                  if (!val || val < yDomain[0] || val > yDomain[1]) return null;
                  return (
                    <circle
                      key={`tt-dot-${key}`}
                      cx={xScale(tooltipProps.tooltipData!.date)}
                      cy={yScale(val)}
                      r={7}
                      fill={ss(key).color}
                      stroke={tokens.colors.surface}
                      strokeWidth={2}
                      pointerEvents="none"
                    />
                  );
                })}
              </>
            )}

            {/* Transparent overlay for mouse events + zoom */}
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

        <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                {data.date.toLocaleDateString('en', { month: 'short', year: 'numeric' })}
              </div>
              {__keys
                .filter((k): k is SeriesKey => isVisible(k))
                .map((key) => (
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
                      {formatRevenue(data.values[key])}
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
