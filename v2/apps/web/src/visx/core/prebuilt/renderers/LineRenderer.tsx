/**
 * LineRenderer — handles 10 line chart types.
 * Variations: ± markers, stacked/stacked100/none, monotoneX/natural curve, ± zoom.
 */
import React, { useMemo, useRef, useEffect } from 'react';
import { scaleLinear, scalePoint } from '@visx/scale';
import { LinePath } from '@visx/shape';
import { curveMonotoneX, curveNatural } from '@visx/curve';
import type { RendererProps, LineConfig } from '../types';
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
import { Trendline } from '../../components/overlays/Trendline';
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
});

const CURVES = { monotoneX: curveMonotoneX, natural: curveNatural } as const;

export default function LineRenderer(props: RendererProps) {
  const cfg = props.config as LineConfig;
  const {
    data, width, height, animate, margin: baseMar, showLegend, legendPosition,
    showDataLabels, palette, referenceLines, columnMapping,
    valueFormat, onReady, xAxisTitle, yAxisTitle, trendline, title, subtitle,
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

  // Zoom hook — always called (React rules); Y-only zoom for categorical X axis
  const zoom = useZoomableChart({ fullXDomain: [0, 1], fullYDomain, innerWidth });
  const effectiveYDomain = cfg.zoomable && zoom.yZoomDomain ? zoom.yZoomDomain : fullYDomain;

  const yScale = useMemo(
    () => scaleLinear({ domain: effectiveYDomain, range: [innerHeight, 0], nice: !zoom.isYZoomed }),
    [effectiveYDomain, innerHeight, zoom.isYZoomed],
  );

  useEffect(() => { zoom.scalesRef.current = { yScale }; });

  const curveFactory = CURVES[cfg.curve] ?? curveMonotoneX;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } = useChartTooltip<{
    category: string; series: string; value: number;
  }, string>();

  React.useEffect(() => {
    if (onReady) onReady({ svgRef, getData: () => data });
  }, [onReady, data]);

  const formatVal = valueFormat === 'percent' ? (v: number) => `${v.toFixed(1)}%`
    : valueFormat === 'compact' ? (v: number) => formatCompact(v)
    : (v: number) => v.toLocaleString();

  const markerVariants = animate
    ? { hidden: { r: 0, opacity: 0 }, visible: (i: number) => ({ r: 4, opacity: 1, transition: { delay: i * 0.03, duration: 0.3 } }) }
    : undefined;

  const renderLines = () => {
    if (isStacked && stackedSeries) {
      return stackedSeries.map((series, si) => {
        const lineData = series.stacks.map((st, ci) => ({
          x: xScale(cartesian.categories[ci]) ?? 0,
          y: yScale(st.y1) as number,
          value: st.value,
          category: cartesian.categories[ci],
        })).filter(d => d.x != null);

        const color = palette[si % palette.length];
        return (
          <g key={series.key}>
            <LinePath
              data={lineData}
              x={d => d.x}
              y={d => d.y}
              stroke={color}
              strokeWidth={2}
              curve={curveFactory}
            />
            {cfg.showMarkers && lineData.map((d, ci) => (
              <AnimatedElement
                key={ci}
                animate={animate}
                element="circle"
                variants={markerVariants}
                custom={ci}
                cx={d.x}
                cy={d.y}
                r={4}
                fill={color}
                stroke="#fff"
                strokeWidth={1.5}
                onMouseMove={(e: React.MouseEvent) => handleMouseMove(e, `${series.key}-${ci}`, { category: d.category, series: series.label, value: d.value })}
                onMouseLeave={handleMouseLeave}
              />
            ))}
          </g>
        );
      });
    }

    // Non-stacked
    return visibleKeys.map((key, si) => {
      const series = cartesian.series.find(s => s.key === key);
      if (!series) return null;
      const color = palette[seriesKeys.indexOf(key) % palette.length];

      const lineData = series.values.map((v, ci) => ({
        x: xScale(cartesian.categories[ci]) ?? 0,
        y: v != null ? (yScale(v) as number) : null,
        value: v,
        category: cartesian.categories[ci],
      }));

      // Filter nulls for line but keep indices for markers
      const validData = lineData.filter(d => d.y != null) as Array<{ x: number; y: number; value: number; category: string }>;

      return (
        <g key={key}>
          <LinePath
            data={validData}
            x={d => d.x}
            y={d => d.y}
            stroke={color}
            strokeWidth={2}
            curve={curveFactory}
          />
          {cfg.showMarkers && validData.map((d, ci) => (
            <AnimatedElement
              key={ci}
              animate={animate}
              element="circle"
              variants={markerVariants}
              custom={ci}
              cx={d.x}
              cy={d.y}
              r={4}
              fill={color}
              stroke="#fff"
              strokeWidth={1.5}
              onMouseMove={(e: React.MouseEvent) => handleMouseMove(e, `${key}-${ci}`, { category: d.category, series: series.label, value: d.value })}
              onMouseLeave={handleMouseLeave}
            />
          ))}
          {showDataLabels && validData.map((d, ci) => (
            <DataLabel key={`dl-${ci}`} x={d.x} y={d.y} value={formatVal(d.value)} direction="up" offset={8} />
          ))}
        </g>
      );
    });
  };

  const legendItems = seriesKeys.map((key, i) => ({ key, label: key, color: palette[i % palette.length], shape: 'line' as const }));

  return (
    <div style={{ display: 'flex', flexDirection: layout.flexDirection, width, height, position: 'relative' }}>
      {showLegend && layout.legendFirst && (
        <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} position={legendPosition} shape="line" />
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
          {renderLines()}
          {trendline && !isStacked && visibleKeys.map((key) => {
            const series = cartesian.series.find(s => s.key === key);
            if (!series) return null;
            const pixelCoords = series.values.map((v, ci) => v != null ? {
              x: xScale(cartesian.categories[ci]) ?? 0,
              y: yScale(v) as number,
            } : null).filter(Boolean) as { x: number; y: number }[];
            return <Trendline key={`trend-${key}`} data={pixelCoords} type={trendline as any} animate={animate} />;
          })}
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
        <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} position={legendPosition} shape="line" />
      )}
    </div>
  );
}
