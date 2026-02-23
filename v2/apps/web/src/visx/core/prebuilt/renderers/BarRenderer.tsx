/**
 * BarRenderer — handles 12 bar/column chart types.
 * Variations: vertical/horizontal, clustered/stacked/stacked100, ± zoom.
 */
import React, { useMemo, useRef, useEffect } from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import type { RendererProps, BarConfig } from '../types';
import { mapToCartesian } from '../data/mapData';
import { computeStacks, computeStacked100, getStackMax } from '../data/stackUtils';
import { useChartSetup } from '../../hooks/useChartSetup';
import { useChartTooltip } from '../../hooks/useChartTooltip';
import { useSeriesToggle } from '../../hooks/useSeriesToggle';
import { useChartLegend } from '../../hooks/useChartLegend';
import { CartesianFrame } from '../../components/frames/CartesianFrame';
import { useZoomableChart } from '../../hooks/useZoomableChart';
import { ZoomControls } from '../../components/zoom/ZoomControls';
import { AnimatedElement } from '../../motion/AnimatedElement';
import { ChartTooltip } from '../../components/overlays/ChartTooltip';
import { InteractiveLegend } from '../../components/legend/InteractiveLegend';
import { DataLabel } from '../../components/overlays/DataLabel';
import { ReferenceLine } from '../../components/overlays/ReferenceLine';
import { SeriesLine } from '../../components/overlays/SeriesLine';
import { ChartTitle } from '../../components/overlays/ChartTitle';
import { createStaggerScale } from '../../motion/factories';
import type { ThemeTokens, ChartThemeConfig } from '../../theme/themeTypes';
import { formatCompact } from '../../utils/formatters';

const createStyles = (tokens: ThemeTokens, ct: ChartThemeConfig) => ({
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
});

export default function BarRenderer(props: RendererProps) {
  const cfg = props.config as BarConfig;
  const {
    data, width, height, animate, margin: baseMar, showLegend, legendPosition,
    showDataLabels, showGrid, palette, referenceLines, columnMapping,
    valueFormat, onReady, xAxisTitle, yAxisTitle, title, subtitle,
  } = props;

  const margin = useMemo(() => xAxisTitle ? { ...baseMar, bottom: baseMar.bottom + 20 } : baseMar, [baseMar, xAxisTitle]);

  const svgRef = useRef<SVGSVGElement>(null);

  const { mergedStyles, tooltipStyle, uid } = useChartSetup({
    createStyles,
    createMotion: (ov) => createStaggerScale(ov),
    styleOverrides: props.styleOverrides,
    motionOverrides: props.motionOverrides,
  });

  const cartesian = useMemo(() => mapToCartesian(data, columnMapping), [data, columnMapping]);
  const seriesKeys = useMemo(() => cartesian.series.map(s => s.key), [cartesian]);
  const { isVisible, toggleSeries, visibleKeys } = useSeriesToggle(seriesKeys);

  const layout = useChartLegend({
    width,
    height,
    position: legendPosition,
    overlay: !showLegend,
  });

  const chartW = showLegend ? layout.chartWidth : width;
  const chartH = showLegend ? layout.chartHeight : height;

  const isHorizontal = cfg.orientation === 'horizontal';
  const isStacked = cfg.stackMode === 'stacked' || cfg.stackMode === 'stacked100';

  // Compute stacked data
  const stackedSeries = useMemo(() => {
    const visibleSet = new Set(visibleKeys);
    if (cfg.stackMode === 'stacked100') return computeStacked100(cartesian, visibleSet);
    if (cfg.stackMode === 'stacked') return computeStacks(cartesian, visibleSet);
    return null;
  }, [cartesian, cfg.stackMode, visibleKeys]);

  // Scales
  const innerWidth = chartW - margin.left - margin.right;
  const innerHeight = chartH - margin.top - margin.bottom;

  const categoryScale = useMemo(
    () => scaleBand({ domain: cartesian.categories, range: [0, isHorizontal ? innerHeight : innerWidth], padding: 0.2 }),
    [cartesian.categories, innerWidth, innerHeight, isHorizontal],
  );

  const groupScale = useMemo(
    () => !isStacked
      ? scaleBand({ domain: visibleKeys, range: [0, categoryScale.bandwidth()], padding: 0.1 })
      : null,
    [visibleKeys, categoryScale, isStacked],
  );

  const valueMax = useMemo(() => {
    if (stackedSeries) return getStackMax(stackedSeries);
    let max = 0;
    for (const s of cartesian.series) {
      if (!isVisible(s.key)) continue;
      for (const v of s.values) {
        if (v != null && Math.abs(v) > max) max = Math.abs(v);
      }
    }
    return max;
  }, [cartesian, stackedSeries, isVisible]);

  const fullValueDomain = useMemo(() => [0, valueMax * 1.05 || 1] as [number, number], [valueMax]);

  const zoom = useZoomableChart({ fullXDomain: [0, 1], fullYDomain: fullValueDomain, innerWidth });
  const effectiveValueDomain = cfg.zoomable && zoom.yZoomDomain ? zoom.yZoomDomain : fullValueDomain;

  const valueScale = useMemo(
    () => scaleLinear({
      domain: effectiveValueDomain,
      range: isHorizontal ? [0, innerWidth] : [innerHeight, 0],
      nice: !zoom.isYZoomed,
    }),
    [effectiveValueDomain, innerWidth, innerHeight, isHorizontal, zoom.isYZoomed],
  );

  useEffect(() => { zoom.scalesRef.current = { yScale: valueScale }; });

  const xScale = isHorizontal ? valueScale : categoryScale;
  const yScale = isHorizontal ? categoryScale : valueScale;

  // Tooltip
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } = useChartTooltip<{
    category: string; series: string; value: number;
  }, string>();

  // Exposed ref
  React.useEffect(() => {
    if (onReady) onReady({ svgRef: svgRef, getData: () => data });
  }, [onReady, data]);

  const formatVal = valueFormat === 'percent'
    ? (v: number) => `${v.toFixed(1)}%`
    : valueFormat === 'compact'
    ? (v: number) => formatCompact(v)
    : (v: number) => v.toLocaleString();

  const motionVariants = animate
    ? { hidden: { scaleY: 0, opacity: 0 }, visible: (i: number) => ({ scaleY: 1, opacity: 1, transition: { delay: i * 0.02, duration: 0.4 } }) }
    : undefined;
  const hMotionVariants = animate
    ? { hidden: { scaleX: 0, opacity: 0 }, visible: (i: number) => ({ scaleX: 1, opacity: 1, transition: { delay: i * 0.02, duration: 0.4 } }) }
    : undefined;

  const renderBars = () => {
    if (isStacked && stackedSeries) {
      return stackedSeries.map((series, si) =>
        series.stacks.map((st, ci) => {
          const cat = cartesian.categories[ci];
          const catPos = categoryScale(cat) ?? 0;
          const bw = categoryScale.bandwidth();

          let x: number, y: number, w: number, h: number;
          if (isHorizontal) {
            x = valueScale(st.y0) as number;
            y = catPos;
            w = Math.abs((valueScale(st.y1) as number) - (valueScale(st.y0) as number));
            h = bw;
          } else {
            x = catPos;
            y = valueScale(st.y1) as number;
            w = bw;
            h = Math.abs((valueScale(st.y0) as number) - (valueScale(st.y1) as number));
          }

          return (
            <AnimatedElement
              key={`${series.key}-${ci}`}
              animate={animate}
              element="rect"
              variants={isHorizontal ? hMotionVariants : motionVariants}
              custom={si * cartesian.categories.length + ci}
              x={x}
              y={y}
              width={Math.max(0, w)}
              height={Math.max(0, h)}
              fill={palette[si % palette.length]}
              opacity={hoveredKey != null && hoveredKey !== `${series.key}-${ci}` ? 0.4 : 1}
              rx={1}
              style={!isHorizontal ? { transformOrigin: `${x + w / 2}px ${innerHeight}px` } : { transformOrigin: `0px ${y + h / 2}px` }}
              onMouseMove={(e: React.MouseEvent) => handleMouseMove(e, `${series.key}-${ci}`, { category: cat, series: series.label, value: st.value })}
              onMouseLeave={handleMouseLeave}
            />
          );
        }),
      );
    }

    // Clustered
    return visibleKeys.map((key, si) => {
      const series = cartesian.series.find(s => s.key === key);
      if (!series || !groupScale) return null;
      return series.values.map((val, ci) => {
        if (val == null) return null;
        const cat = cartesian.categories[ci];
        const catPos = categoryScale(cat) ?? 0;
        const groupPos = groupScale(key) ?? 0;

        let x: number, y: number, w: number, h: number;
        if (isHorizontal) {
          x = 0;
          y = catPos + groupPos;
          w = Math.max(0, (valueScale(Math.abs(val)) as number));
          h = groupScale.bandwidth();
        } else {
          x = catPos + groupPos;
          y = valueScale(Math.abs(val)) as number;
          w = groupScale.bandwidth();
          h = innerHeight - (valueScale(Math.abs(val)) as number);
        }

        return (
          <AnimatedElement
            key={`${key}-${ci}`}
            animate={animate}
            element="rect"
            variants={isHorizontal ? hMotionVariants : motionVariants}
            custom={si * cartesian.categories.length + ci}
            x={x}
            y={y}
            width={Math.max(0, w)}
            height={Math.max(0, h)}
            fill={palette[si % palette.length]}
            opacity={hoveredKey != null && hoveredKey !== `${key}-${ci}` ? 0.4 : 1}
            rx={1}
            style={!isHorizontal ? { transformOrigin: `${x + w / 2}px ${innerHeight}px` } : { transformOrigin: `0px ${y + h / 2}px` }}
            onMouseMove={(e: React.MouseEvent) => handleMouseMove(e, `${key}-${ci}`, { category: cat, series: series.label, value: val })}
            onMouseLeave={handleMouseLeave}
          />
        );
      });
    });
  };

  const legendItems = seriesKeys.map((key, i) => ({
    key,
    label: key,
    color: palette[i % palette.length],
  }));

  return (
    <div style={{ display: 'flex', flexDirection: layout.flexDirection, width, height, position: 'relative' }}>
      {showLegend && layout.legendFirst && (
        <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} position={legendPosition} />
      )}
      <div style={{ position: 'relative', flex: 1 }}>
        <CartesianFrame
          width={chartW}
          height={chartH}
          margin={margin}
          xScale={xScale as any}
          yScale={yScale as any}
          axis={mergedStyles.axis}
          grid={mergedStyles.grid}
          useSmartAxis
          svgRef={svgRef}
          tickFormatY={isHorizontal ? undefined : (v) => formatVal(Number(v))}
          tickFormatX={isHorizontal ? (v) => formatVal(Number(v)) : undefined}
          xAxisTitle={xAxisTitle}
          yAxisTitle={yAxisTitle}
        >
          <ChartTitle title={title ?? ''} subtitle={subtitle} x={0} y={-margin.top + 14} show={!!title} />
          {renderBars()}
          {isStacked && !isHorizontal && stackedSeries && stackedSeries.map((series, si) => {
            const points = series.stacks.map((st, ci) => ({
              x: (categoryScale(cartesian.categories[ci]) ?? 0) + categoryScale.bandwidth() / 2,
              y: valueScale(st.y1) as number,
            }));
            return <SeriesLine key={`sl-${series.key}`} points={points} strokeDasharray="2 2" />;
          })}
          {showDataLabels && !isStacked && visibleKeys.map((key, si) => {
            const series = cartesian.series.find(s => s.key === key);
            if (!series || !groupScale) return null;
            return series.values.map((val, ci) => {
              if (val == null) return null;
              const cat = cartesian.categories[ci];
              const catPos = (categoryScale(cat) ?? 0) + (groupScale(key) ?? 0);
              if (isHorizontal) {
                return (
                  <DataLabel
                    key={`dl-${key}-${ci}`}
                    x={(valueScale(Math.abs(val)) as number) + 4}
                    y={catPos + groupScale.bandwidth() / 2}
                    value={formatVal(val)}
                    anchor="start"
                    direction="right"
                    offset={2}
                  />
                );
              }
              return (
                <DataLabel
                  key={`dl-${key}-${ci}`}
                  x={catPos + groupScale.bandwidth() / 2}
                  y={valueScale(Math.abs(val)) as number}
                  value={formatVal(val)}
                  direction="up"
                  offset={4}
                />
              );
            });
          })}
          {referenceLines?.map((rl, i) => (
            <ReferenceLine
              key={`ref-${i}`}
              value={rl.value}
              scale={rl.axis === 'y' ? (v: number) => valueScale(v) as number : (v: number) => categoryScale(String(v)) as number}
              orientation={rl.axis === 'y' ? 'horizontal' : 'vertical'}
              length={rl.axis === 'y' ? innerWidth : innerHeight}
              label={rl.label}
              animate={animate}
            />
          ))}
        </CartesianFrame>
        {cfg.zoomable && (
          <ZoomControls
            isZoomed={zoom.isZoomed}
            onReset={zoom.resetZoom}
            onZoomIn={zoom.zoomYIn}
            onZoomOut={zoom.zoomYOut}
            marginBottom={margin.bottom}
            marginRight={margin.right}
          />
        )}
        <ChartTooltip
          tooltipOpen={tooltipProps.tooltipOpen}
          tooltipData={tooltipProps.tooltipData}
          tooltipLeft={tooltipProps.tooltipLeft}
          tooltipTop={tooltipProps.tooltipTop}
          tooltipStyle={tooltipStyle}
        >
          {(d) => (
            <div>
              <strong>{d.category}</strong>
              <div>{d.series}: {formatVal(d.value)}</div>
            </div>
          )}
        </ChartTooltip>
      </div>
      {showLegend && !layout.legendFirst && (
        <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} position={legendPosition} />
      )}
    </div>
  );
}
