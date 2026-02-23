/**
 * ScatterRenderer — handles 8 scatter/bubble chart types.
 * Variations: ± join lines (straight/smooth), ± markers, bubble sizing, ± zoom.
 */
import React, { useMemo, useRef, useEffect } from 'react';
import { scaleLinear, scaleSqrt } from '@visx/scale';
import { LinePath } from '@visx/shape';
import { curveMonotoneX, curveNatural } from '@visx/curve';
import type { RendererProps, ScatterConfig } from '../types';
import { mapToScatter } from '../data/mapData';
import { useChartSetup } from '../../hooks/useChartSetup';
import { useChartTooltip } from '../../hooks/useChartTooltip';
import { useChartLegend } from '../../hooks/useChartLegend';
import { useZoomableChart } from '../../hooks/useZoomableChart';
import { CartesianFrame } from '../../components/frames/CartesianFrame';
import { ZoomControls } from '../../components/zoom/ZoomControls';
import { AnimatedElement } from '../../motion/AnimatedElement';
import { ChartTooltip } from '../../components/overlays/ChartTooltip';
import { InteractiveLegend } from '../../components/legend/InteractiveLegend';
import { Trendline } from '../../components/overlays/Trendline';
import { DropLine } from '../../components/overlays/DropLine';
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

export default function ScatterRenderer(props: RendererProps) {
  const cfg = props.config as ScatterConfig;
  const {
    data, width, height, animate, margin: baseMar, showLegend, legendPosition,
    palette, columnMapping, valueFormat, onReady, xAxisTitle, yAxisTitle, trendline,
    title, subtitle,
  } = props;

  const svgRef = useRef<SVGSVGElement>(null);
  const { mergedStyles, tooltipStyle } = useChartSetup({ createStyles, styleOverrides: props.styleOverrides });

  const margin = useMemo(() => xAxisTitle ? { ...baseMar, bottom: baseMar.bottom + 20 } : baseMar, [baseMar, xAxisTitle]);

  const points = useMemo(() => mapToScatter(data, columnMapping), [data, columnMapping]);

  const layout = useChartLegend({ width, height, position: legendPosition, overlay: !showLegend });
  const chartW = showLegend ? layout.chartWidth : width;
  const chartH = showLegend ? layout.chartHeight : height;

  const innerWidth = chartW - margin.left - margin.right;
  const innerHeight = chartH - margin.top - margin.bottom;

  // Group by group field
  const groups = useMemo(() => {
    const map = new Map<string, typeof points>();
    for (const p of points) {
      const g = p.group ?? 'default';
      if (!map.has(g)) map.set(g, []);
      map.get(g)!.push(p);
    }
    return Array.from(map.entries());
  }, [points]);

  const xDomain = useMemo(() => {
    if (!points.length) return [0, 1] as [number, number];
    let min = Infinity, max = -Infinity;
    for (const p of points) { if (p.x < min) min = p.x; if (p.x > max) max = p.x; }
    const pad = (max - min) * 0.05 || 1;
    return [min - pad, max + pad] as [number, number];
  }, [points]);

  const yDomain = useMemo(() => {
    if (!points.length) return [0, 1] as [number, number];
    let min = Infinity, max = -Infinity;
    for (const p of points) { if (p.y < min) min = p.y; if (p.y > max) max = p.y; }
    const pad = (max - min) * 0.05 || 1;
    return [min - pad, max + pad] as [number, number];
  }, [points]);

  // Zoom hook — always called (React rules), but zoom state only used when zoomable
  const zoom = useZoomableChart({ fullXDomain: xDomain, fullYDomain: yDomain, innerWidth });

  const effectiveXDomain = cfg.zoomable && zoom.xZoomDomain ? zoom.xZoomDomain : xDomain;
  const effectiveYDomain = cfg.zoomable && zoom.yZoomDomain ? zoom.yZoomDomain : yDomain;

  const xScale = useMemo(() => scaleLinear({ domain: effectiveXDomain, range: [0, innerWidth], nice: !zoom.isXZoomed }), [effectiveXDomain, innerWidth, zoom.isXZoomed]);
  const yScale = useMemo(() => scaleLinear({ domain: effectiveYDomain, range: [innerHeight, 0], nice: !zoom.isYZoomed }), [effectiveYDomain, innerHeight, zoom.isYZoomed]);

  // Keep zoom scales ref current
  useEffect(() => { zoom.scalesRef.current = { xScale, yScale }; });

  // Merge svgRef and zoom container ref
  useEffect(() => {
    if (cfg.zoomable && svgRef.current) {
      zoom.zoomContainerRef.current = svgRef.current;
    }
  });

  const sizeScale = useMemo(() => {
    if (!cfg.sizeColumn) return null;
    let max = 0;
    for (const p of points) { if (p.size != null && p.size > max) max = p.size; }
    return scaleSqrt({ domain: [0, max || 1], range: [4, 30] });
  }, [cfg.sizeColumn, points]);

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } = useChartTooltip<{
    x: number; y: number; size?: number; group?: string;
  }>();

  React.useEffect(() => {
    if (onReady) onReady({ svgRef, getData: () => data });
  }, [onReady, data]);

  const formatVal = valueFormat === 'compact' ? (v: number) => formatCompact(v)
    : (v: number) => v.toLocaleString();

  const curveFactory = cfg.join === 'smooth' ? curveNatural : curveMonotoneX;

  const dotVariants = animate
    ? { hidden: { r: 0, opacity: 0 }, visible: (i: number) => ({ r: sizeScale ? undefined : 5, opacity: 1, transition: { delay: i * 0.01, duration: 0.3 } }) }
    : undefined;

  const legendItems = groups.map(([g], i) => ({ key: g, label: g, color: palette[i % palette.length] }));

  return (
    <div style={{ display: 'flex', flexDirection: layout.flexDirection, width, height, position: 'relative' }}>
      {showLegend && groups.length > 1 && layout.legendFirst && (
        <InteractiveLegend items={legendItems} isVisible={() => true} onToggle={() => {}} position={legendPosition} />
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
          showGridColumns
          tickFormatX={(v) => formatVal(Number(v))}
          tickFormatY={(v) => formatVal(Number(v))}
          xAxisTitle={xAxisTitle}
          yAxisTitle={yAxisTitle}
        >
          <ChartTitle title={title ?? ''} subtitle={subtitle} x={0} y={-margin.top + 14} show={!!title} />
          {/* Join lines */}
          {cfg.join !== 'none' && groups.map(([g, pts], gi) => (
            <LinePath
              key={`line-${g}`}
              data={pts.sort((a, b) => a.x - b.x)}
              x={d => xScale(d.x) ?? 0}
              y={d => yScale(d.y) ?? 0}
              stroke={palette[gi % palette.length]}
              strokeWidth={1.5}
              curve={curveFactory}
              strokeOpacity={0.6}
            />
          ))}
          {/* Points */}
          {cfg.showMarkers && groups.map(([g, pts], gi) =>
            pts.map((p, pi) => {
              const r = sizeScale && p.size != null ? sizeScale(p.size) : 5;
              return (
                <AnimatedElement
                  key={`${g}-${pi}`}
                  animate={animate}
                  element="circle"
                  variants={dotVariants}
                  custom={gi * pts.length + pi}
                  cx={xScale(p.x) ?? 0}
                  cy={yScale(p.y) ?? 0}
                  r={r}
                  fill={palette[gi % palette.length]}
                  fillOpacity={cfg.sizeColumn ? 0.6 : 0.8}
                  stroke="#fff"
                  strokeWidth={1}
                  onMouseMove={(e: React.MouseEvent) =>
                    handleMouseMove(e, `${g}-${pi}` as any, { x: p.x, y: p.y, size: p.size, group: g })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
              );
            }),
          )}
          {/* Trendline per group */}
          {trendline && groups.map(([g, pts], gi) => {
            const pixelCoords = pts.map(p => ({ x: xScale(p.x) ?? 0, y: yScale(p.y) ?? 0 }));
            return <Trendline key={`trend-${g}`} data={pixelCoords} type={trendline as any} animate={animate} />;
          })}
          {/* Drop lines on hover */}
          {hoveredKey != null && (() => {
            const [gName, piStr] = String(hoveredKey).split('-');
            const pi = parseInt(piStr, 10);
            const group = groups.find(([g]) => g === gName);
            const pt = group?.[1][pi];
            if (!pt) return null;
            const px = xScale(pt.x) ?? 0;
            const py = yScale(pt.y) ?? 0;
            return (
              <>
                <DropLine x={px} y={py} target={innerHeight} orientation="vertical" />
                <DropLine x={px} y={py} target={0} orientation="horizontal" />
              </>
            );
          })()}
        </CartesianFrame>
        {cfg.zoomable && (
          <ZoomControls
            isZoomed={zoom.isZoomed}
            onReset={zoom.resetZoom}
            onZoomIn={zoom.zoomIn}
            onZoomOut={zoom.zoomOut}
            marginBottom={margin.bottom}
            marginRight={margin.right}
          />
        )}
        <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
          {(d) => (
            <div>
              {d.group && d.group !== 'default' && <strong>{d.group}</strong>}
              <div>x: {formatVal(d.x)}, y: {formatVal(d.y)}</div>
              {d.size != null && <div>size: {formatVal(d.size)}</div>}
            </div>
          )}
        </ChartTooltip>
      </div>
      {showLegend && groups.length > 1 && !layout.legendFirst && (
        <InteractiveLegend items={legendItems} isVisible={() => true} onToggle={() => {}} position={legendPosition} />
      )}
    </div>
  );
}
