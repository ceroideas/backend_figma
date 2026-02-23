/**
 * StockRenderer — handles 4 stock chart types: HLC, OHLC, VHLC, VOHLC.
 */
import React, { useMemo, useRef } from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import type { RendererProps, StockConfig } from '../types';
import { mapToOHLC } from '../data/mapData';
import { useChartSetup } from '../../hooks/useChartSetup';
import { useChartTooltip } from '../../hooks/useChartTooltip';
import { CartesianFrame } from '../../components/frames/CartesianFrame';
import { AnimatedElement } from '../../motion/AnimatedElement';
import { ChartTooltip } from '../../components/overlays/ChartTooltip';
import { UpDownBar } from '../../components/overlays/UpDownBar';
import { ChartTitle } from '../../components/overlays/ChartTitle';
import type { ThemeTokens, ChartThemeConfig } from '../../theme/themeTypes';
import { formatCompact } from '../../utils/formatters';

const createStyles = (tokens: ThemeTokens, _ct: ChartThemeConfig) => ({
  axis: {
    stroke: tokens.colors.border,
    tickStroke: 'transparent',
    tickLength: 0,
    tickLabelColor: tokens.colors.textSecondary,
    tickLabelFontSize: 11,
    tickLabelFontFamily: tokens.fonts.ui,
    baselineStroke: tokens.colors.border,
    baselineWidth: 1,
  },
  grid: {
    stroke: tokens.colors.border,
    strokeOpacity: 0.5,
    strokeDasharray: '2 3',
  },
  positive: tokens.colors.positive,
  negative: tokens.colors.negative,
});

export default function StockRenderer(props: RendererProps) {
  const cfg = props.config as StockConfig;
  const {
    data, width, height, animate, margin: baseMar, columnMapping, valueFormat, onReady,
    xAxisTitle, yAxisTitle, title, subtitle,
  } = props;

  const svgRef = useRef<SVGSVGElement>(null);
  const { mergedStyles, tooltipStyle } = useChartSetup({ createStyles, styleOverrides: props.styleOverrides });

  const margin = useMemo(() => xAxisTitle ? { ...baseMar, bottom: baseMar.bottom + 20 } : baseMar, [baseMar, xAxisTitle]);

  const bars = useMemo(() => mapToOHLC(data, columnMapping), [data, columnMapping]);
  const hasVolume = cfg.variant === 'vhlc' || cfg.variant === 'vohlc';
  const hasOpen = cfg.variant === 'ohlc' || cfg.variant === 'vohlc';

  // Split height: 70% price, 30% volume
  const priceRatio = hasVolume ? 0.7 : 1;
  const innerWidth = width - margin.left - margin.right;
  const totalInnerHeight = height - margin.top - margin.bottom;
  const priceHeight = totalInnerHeight * priceRatio;
  const volumeHeight = hasVolume ? totalInnerHeight * 0.25 : 0;
  const volumeGap = hasVolume ? totalInnerHeight * 0.05 : 0;

  const xScale = useMemo(
    () => scaleBand({ domain: bars.map(b => b.date), range: [0, innerWidth], padding: 0.3 }),
    [bars, innerWidth],
  );

  const priceDomain = useMemo(() => {
    let min = Infinity, max = -Infinity;
    for (const b of bars) {
      if (b.low < min) min = b.low;
      if (b.high > max) max = b.high;
    }
    const pad = (max - min) * 0.05 || 1;
    return [min - pad, max + pad] as [number, number];
  }, [bars]);

  const yScale = useMemo(
    () => scaleLinear({ domain: priceDomain, range: [priceHeight, 0], nice: true }),
    [priceDomain, priceHeight],
  );

  const volumeMax = useMemo(() => {
    if (!hasVolume) return 0;
    let max = 0;
    for (const b of bars) { if ((b.volume ?? 0) > max) max = b.volume ?? 0; }
    return max;
  }, [bars, hasVolume]);

  const volumeScale = useMemo(
    () => hasVolume ? scaleLinear({ domain: [0, volumeMax || 1], range: [volumeHeight, 0] }) : null,
    [volumeMax, volumeHeight, hasVolume],
  );

  const { handleMouseMove, handleMouseLeave, tooltipProps } = useChartTooltip<{
    date: string; open: number; high: number; low: number; close: number; volume?: number;
  }>();

  React.useEffect(() => {
    if (onReady) onReady({ svgRef, getData: () => data });
  }, [onReady, data]);

  const formatVal = valueFormat === 'compact' ? (v: number) => formatCompact(v) : (v: number) => v.toLocaleString();

  const barWidth = xScale.bandwidth();
  const tickWidth = Math.max(barWidth * 0.3, 2);

  const candleVariants = animate
    ? { hidden: { opacity: 0, scaleY: 0 }, visible: (i: number) => ({ opacity: 1, scaleY: 1, transition: { delay: i * 0.02, duration: 0.3 } }) }
    : undefined;

  return (
    <div style={{ position: 'relative' }}>
      <CartesianFrame
        width={width}
        height={height}
        margin={margin}
        xScale={xScale as any}
        yScale={yScale as any}
        axis={mergedStyles.axis}
        grid={mergedStyles.grid}
        useSmartAxis
        svgRef={svgRef}
        tickFormatY={(v) => formatVal(Number(v))}
        xAxisTitle={xAxisTitle}
        yAxisTitle={yAxisTitle}
      >
        <ChartTitle title={title ?? ''} subtitle={subtitle} x={0} y={-margin.top + 14} show={!!title} />
        {/* Price bars */}
        {bars.map((bar, i) => {
          const cx = (xScale(bar.date) ?? 0) + barWidth / 2;
          const isUp = bar.close >= (hasOpen ? bar.open : bar.low);
          const color = isUp ? mergedStyles.positive : mergedStyles.negative;

          return (
            <g
              key={bar.date}
              onMouseMove={(e) => handleMouseMove(e, i as any, bar)}
              onMouseLeave={handleMouseLeave}
              style={{ cursor: 'crosshair' }}
            >
              {/* High-Low line */}
              <AnimatedElement
                animate={animate}
                element="line"
                variants={candleVariants}
                custom={i}
                x1={cx}
                y1={yScale(bar.high) as number}
                x2={cx}
                y2={yScale(bar.low) as number}
                stroke={color}
                strokeWidth={1}
              />
              {/* Close tick (right) */}
              <AnimatedElement
                animate={animate}
                element="line"
                variants={candleVariants}
                custom={i}
                x1={cx}
                y1={yScale(bar.close) as number}
                x2={cx + tickWidth}
                y2={yScale(bar.close) as number}
                stroke={color}
                strokeWidth={2}
              />
              {/* Open tick (left) — OHLC/VOHLC only */}
              {hasOpen && (
                <AnimatedElement
                  animate={animate}
                  element="line"
                  variants={candleVariants}
                  custom={i}
                  x1={cx - tickWidth}
                  y1={yScale(bar.open) as number}
                  x2={cx}
                  y2={yScale(bar.open) as number}
                  stroke={color}
                  strokeWidth={2}
                />
              )}
              {/* Body fill between open/close — OHLC/VOHLC only */}
              {hasOpen && (
                <UpDownBar
                  x={cx - barWidth * 0.3}
                  yTop={yScale(Math.max(bar.open, bar.close)) as number}
                  yBottom={yScale(Math.min(bar.open, bar.close)) as number}
                  width={barWidth * 0.6}
                  isUp={bar.close >= bar.open}
                  fillOpacity={0.3}
                />
              )}
            </g>
          );
        })}
        {/* Volume bars */}
        {hasVolume && volumeScale && bars.map((bar, i) => {
          const x = xScale(bar.date) ?? 0;
          const vol = bar.volume ?? 0;
          const isUp = bar.close >= (hasOpen ? bar.open : bar.low);
          const barH = volumeHeight - (volumeScale(vol) as number);

          return (
            <AnimatedElement
              key={`vol-${bar.date}`}
              animate={animate}
              element="rect"
              variants={candleVariants}
              custom={i}
              x={x}
              y={priceHeight + volumeGap + (volumeScale(vol) as number)}
              width={barWidth}
              height={Math.max(0, barH)}
              fill={isUp ? mergedStyles.positive : mergedStyles.negative}
              fillOpacity={0.3}
            />
          );
        })}
      </CartesianFrame>
      <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
        {(d) => (
          <div style={{ minWidth: 120 }}>
            <strong>{d.date}</strong>
            {hasOpen && <div>O: {formatVal(d.open)}</div>}
            <div>H: {formatVal(d.high)}</div>
            <div>L: {formatVal(d.low)}</div>
            <div>C: {formatVal(d.close)}</div>
            {d.volume != null && <div>Vol: {formatVal(d.volume)}</div>}
          </div>
        )}
      </ChartTooltip>
    </div>
  );
}
