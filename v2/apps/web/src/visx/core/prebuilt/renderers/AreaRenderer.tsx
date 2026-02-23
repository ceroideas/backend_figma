/**
 * AreaRenderer — handles 6 area chart types.
 * Variations: none/stacked/stacked100, monotoneX/natural curve, ± zoom.
 */
import React, { useMemo, useRef, useEffect } from 'react';
import { scaleLinear, scalePoint } from '@visx/scale';
import { AreaClosed, LinePath } from '@visx/shape';
import { curveMonotoneX, curveNatural } from '@visx/curve';
import type { RendererProps, AreaConfig } from '../types';
import { mapToCartesian } from '../data/mapData';
import { computeStacks, computeStacked100, getStackMax } from '../data/stackUtils';
import { useChartSetup } from '../../hooks/useChartSetup';
import { useChartTooltip } from '../../hooks/useChartTooltip';
import { useSeriesToggle } from '../../hooks/useSeriesToggle';
import { useChartLegend } from '../../hooks/useChartLegend';
import { CartesianFrame } from '../../components/frames/CartesianFrame';
import { useZoomableChart } from '../../hooks/useZoomableChart';
import { ZoomControls } from '../../components/zoom/ZoomControls';
import { ChartTooltip } from '../../components/overlays/ChartTooltip';
import { InteractiveLegend } from '../../components/legend/InteractiveLegend';
import { ReferenceLine } from '../../components/overlays/ReferenceLine';
import { ChartTitle } from '../../components/overlays/ChartTitle';
import type { ThemeTokens, ChartThemeConfig } from '../../theme/themeTypes';
import { withAlpha } from '../../theme/tokens';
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
});

const CURVES = { monotoneX: curveMonotoneX, natural: curveNatural } as const;

export default function AreaRenderer(props: RendererProps) {
  const cfg = props.config as AreaConfig;
  const {
    data, width, height, animate, margin: baseMar, showLegend, legendPosition,
    palette, referenceLines, columnMapping, valueFormat, onReady, xAxisTitle, yAxisTitle,
    title, subtitle,
  } = props;

  const svgRef = useRef<SVGSVGElement>(null);
  const { mergedStyles, tooltipStyle } = useChartSetup({ createStyles, styleOverrides: props.styleOverrides });

  const margin = useMemo(() => xAxisTitle ? { ...baseMar, bottom: baseMar.bottom + 20 } : baseMar, [baseMar, xAxisTitle]);

  const cartesian = useMemo(() => mapToCartesian(data, columnMapping), [data, columnMapping]);
  const seriesKeys = useMemo(() => cartesian.series.map(s => s.key), [cartesian]);
  const { isVisible, toggleSeries, visibleKeys } = useSeriesToggle(seriesKeys);

  const layout = useChartLegend({ width, height, position: legendPosition, overlay: !showLegend });
  const chartW = showLegend ? layout.chartWidth : width;
  const chartH = showLegend ? layout.chartHeight : height;

  const isStacked = cfg.stackMode === 'stacked' || cfg.stackMode === 'stacked100';

  const stackedSeries = useMemo(() => {
    const visibleSet = new Set(visibleKeys);
    if (cfg.stackMode === 'stacked100') return computeStacked100(cartesian, visibleSet);
    if (cfg.stackMode === 'stacked') return computeStacks(cartesian, visibleSet);
    return null;
  }, [cartesian, cfg.stackMode, visibleKeys]);

  const innerWidth = chartW - margin.left - margin.right;
  const innerHeight = chartH - margin.top - margin.bottom;

  const xScale = useMemo(
    () => scalePoint({ domain: cartesian.categories, range: [0, innerWidth], padding: 0.5 }),
    [cartesian.categories, innerWidth],
  );

  const valueMax = useMemo(() => {
    if (stackedSeries) return getStackMax(stackedSeries);
    let max = 0;
    for (const s of cartesian.series) {
      if (!isVisible(s.key)) continue;
      for (const v of s.values) { if (v != null && Math.abs(v) > max) max = Math.abs(v); }
    }
    return max;
  }, [cartesian, stackedSeries, isVisible]);

  const fullYDomain = useMemo(() => [0, valueMax * 1.05 || 1] as [number, number], [valueMax]);

  const zoom = useZoomableChart({ fullXDomain: [0, 1], fullYDomain, innerWidth });
  const effectiveYDomain = cfg.zoomable && zoom.yZoomDomain ? zoom.yZoomDomain : fullYDomain;

  const yScale = useMemo(
    () => scaleLinear({ domain: effectiveYDomain, range: [innerHeight, 0], nice: !zoom.isYZoomed }),
    [effectiveYDomain, innerHeight, zoom.isYZoomed],
  );

  useEffect(() => { zoom.scalesRef.current = { yScale }; });

  const curveFactory = CURVES[cfg.curve] ?? curveMonotoneX;

  const { handleMouseMove, handleMouseLeave, tooltipProps } = useChartTooltip<{
    category: string; series: string; value: number;
  }>();

  React.useEffect(() => {
    if (onReady) onReady({ svgRef, getData: () => data });
  }, [onReady, data]);

  const formatVal = valueFormat === 'percent' ? (v: number) => `${v.toFixed(1)}%`
    : valueFormat === 'compact' ? (v: number) => formatCompact(v)
    : (v: number) => v.toLocaleString();

  const renderAreas = () => {
    if (isStacked && stackedSeries) {
      // Render in reverse so first series is on top
      return [...stackedSeries].reverse().map((series, ri) => {
        const si = stackedSeries.length - 1 - ri;
        const color = palette[si % palette.length];
        const areaData = series.stacks.map((st, ci) => ({
          x: xScale(cartesian.categories[ci]) ?? 0,
          y0: yScale(st.y0) as number,
          y1: yScale(st.y1) as number,
          value: st.value,
          category: cartesian.categories[ci],
        }));

        return (
          <g key={series.key}>
            <AreaClosed
              data={areaData}
              x={d => d.x}
              y0={d => d.y0}
              y1={d => d.y1}
              yScale={yScale}
              fill={withAlpha(color, 0.7)}
              curve={curveFactory}
            />
            <LinePath
              data={areaData}
              x={d => d.x}
              y={d => d.y1}
              stroke={color}
              strokeWidth={1.5}
              curve={curveFactory}
            />
          </g>
        );
      });
    }

    // Non-stacked: overlapping areas
    return visibleKeys.map((key) => {
      const series = cartesian.series.find(s => s.key === key);
      if (!series) return null;
      const si = seriesKeys.indexOf(key);
      const color = palette[si % palette.length];

      const areaData = series.values.map((v, ci) => ({
        x: xScale(cartesian.categories[ci]) ?? 0,
        y: v != null ? (yScale(v) as number) : (yScale(0) as number),
        value: v ?? 0,
        category: cartesian.categories[ci],
      }));

      return (
        <g key={key}>
          <AreaClosed
            data={areaData}
            x={d => d.x}
            y={d => d.y}
            yScale={yScale}
            fill={withAlpha(color, 0.3)}
            curve={curveFactory}
          />
          <LinePath
            data={areaData}
            x={d => d.x}
            y={d => d.y}
            stroke={color}
            strokeWidth={2}
            curve={curveFactory}
          />
        </g>
      );
    });
  };

  // Invisible hover rects for tooltip
  const renderHoverZones = () => {
    const step = innerWidth / Math.max(1, cartesian.categories.length - 1);
    return cartesian.categories.map((cat, ci) => (
      <rect
        key={ci}
        x={(xScale(cat) ?? 0) - step / 2}
        y={0}
        width={step}
        height={innerHeight}
        fill="transparent"
        onMouseMove={(e) => {
          const vals = visibleKeys.map(k => {
            const s = cartesian.series.find(ss => ss.key === k);
            return s?.values[ci] ?? 0;
          });
          const total = vals.reduce((a, b) => a + (b ?? 0), 0);
          handleMouseMove(e, ci as any, { category: cat, series: `Total`, value: total });
        }}
        onMouseLeave={handleMouseLeave}
      />
    ));
  };

  const legendItems = seriesKeys.map((key, i) => ({ key, label: key, color: palette[i % palette.length] }));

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
          tickFormatY={(v) => formatVal(Number(v))}
          xAxisTitle={xAxisTitle}
          yAxisTitle={yAxisTitle}
        >
          <ChartTitle title={title ?? ''} subtitle={subtitle} x={0} y={-margin.top + 14} show={!!title} />
          {renderAreas()}
          {renderHoverZones()}
          {referenceLines?.map((rl, i) => (
            <ReferenceLine
              key={`ref-${i}`}
              value={rl.value}
              scale={(v: number) => yScale(v) as number}
              orientation="horizontal"
              length={innerWidth}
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
        <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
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
