import React from 'react';
import { AreaClosed, LinePath } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scaleTime, scaleLinear } from '@visx/scale';
import { GridRows } from '@visx/grid';
import { LinearGradient } from '@visx/gradient';
import { Group } from '@visx/group';
import { motion } from 'framer-motion';
import { useChartInView } from '@core/motion';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { useZoomableChart } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { CartesianFrame } from '@core/components';
import { SmartAxisRight, useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { InteractiveLegend } from '@core/components';
import { ZoomControls } from '@core/components';
import { AxisZoomStrip } from '@core/components';
import { AnnotationLayer } from '@core/components';
import type { CoordinateResolver } from '@core/types';
import { getDate, getNav, getDrawdown, resolveData } from './EquityCurveChart.data';
import type { EquityDatum } from './EquityCurveChart.data';
import { createEquityCurveStyles } from './EquityCurveChart.styles';
import { createEquityCurveChartMotion, clipTransition as __clipTransition_default, clipVariants as __clipVariants_default } from './EquityCurveChart.motion';
import type { ChartProps, ExportRow } from '@core/types';

const SERIES_KEYS = ['NAV', 'Drawdown'] as const;

export function EquityCurveChart({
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
    createStyles: createEquityCurveStyles,
    createMotion: createEquityCurveChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const inView = useChartInView();
  const clipTransition = motionResult?.clipTransition ?? __clipTransition_default;
  const clipVariants = (motionResult?.clipVariants ?? __clipVariants_default) as typeof __clipVariants_default;

  const { equityData: __data, xDomain, navDomain, drawdownDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ label: string; nav: number; drawdown: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();
  const { hiddenSeries, toggleSeries, isVisible } = useSeriesToggle(SERIES_KEYS);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'top' });

  const { margin, axis, grid, nav, drawdown, divider, label } = mergedStyles;
  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Zoom support — time-series x-axis
  const fullXDomain: [number, number] = [xDomain[0].getTime(), xDomain[1].getTime()];
  const zoom = useZoomableChart({ fullXDomain, innerWidth });
  const visibleData = zoom.filterData(__data, (d: EquityDatum) => getDate(d).getTime());

  // Split: 65% for NAV, 35% for drawdown with gap
  const navHeight = innerHeight * 0.65;
  const gapHeight = 12;
  const ddHeight = innerHeight - navHeight - gapHeight;

  const xScale = scaleTime({
    domain: zoom.isZoomed
      ? [new Date(zoom.zoomDomain![0]), new Date(zoom.zoomDomain![1])]
      : xDomain,
    range: [0, innerWidth],
  });
  zoom.scalesRef.current = { xScale };

  const visibleNavValues = visibleData.map(getNav);
  const visibleDdValues = visibleData.map(getDrawdown);

  const navScale = scaleLinear({
    domain: visibleNavValues.length > 0
      ? [Math.min(...visibleNavValues) * 0.95, Math.max(...visibleNavValues) * 1.05]
      : navDomain,
    range: [navHeight, 0],
    nice: true,
  });

  const ddScale = scaleLinear({
    domain: visibleDdValues.length > 0
      ? [Math.min(...visibleDdValues) * 1.2, 0]
      : drawdownDomain,
    range: [ddHeight, 0],
  });

  const clipId = `equity-clip-${uid}`;
  const gradientId = `equity-grad-${uid}`;

  const showNav = isVisible('NAV');
  const showDrawdown = isVisible('Drawdown');

  const legendItems = [
    { key: 'NAV', label: 'Portfolio NAV', color: nav.lineColor },
    { key: 'Drawdown', label: 'Drawdown', color: drawdown.fillColor },
  ];

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <InteractiveLegend
        items={legendItems}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="line"
        position="top"
      />
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }} onTouchStart={markTouch}>
        <CartesianFrame
          width={chartWidth}
          height={chartHeight}
          margin={margin}
          xScale={xScale}
          yScale={navScale}
          axis={axis}
          grid={{ stroke: 'transparent', strokeOpacity: 0, strokeDasharray: '' }}
          useSmartAxis
          svgRef={zoom.zoomContainerRef as React.Ref<SVGSVGElement>}
          numTicksX={6}
          numTicksY={4}
          tickFormatX={((v: unknown) => {
            const d = v as Date;
            return d.toLocaleDateString('en', { month: 'short', year: '2-digit' });
          }) as (v: unknown) => string}
          tickFormatY={((v: unknown) => `$${(Number(v) / 1000).toFixed(0)}K`) as (v: unknown) => string}
          onLabelTooltip={onLabelTooltip}
        >
          <LinearGradient
            id={gradientId}
            from={nav.gradientFrom}
            to={nav.gradientTo}
            fromOpacity={nav.gradientFromOpacity}
            toOpacity={nav.gradientToOpacity}
          />
          <defs>
            <clipPath id={clipId}>
              {animate ? (
                <motion.rect
                  x={0}
                  y={0}
                  height={innerHeight + margin.top + margin.bottom}
                  initial="hidden"
                  animate={inView ? 'visible' : 'hidden'}
                  variants={clipVariants as any}
                  style={{ width: innerWidth + margin.right }}
                  transition={clipTransition as any}
                />
              ) : (
                <rect x={0} y={0} width={innerWidth + margin.right} height={innerHeight + margin.top + margin.bottom} />
              )}
            </clipPath>
          </defs>

            {/* === NAV section === */}
            {showNav && (
              <>
                <GridRows
                  scale={navScale}
                  width={innerWidth}
                  stroke={grid.stroke}
                  strokeOpacity={grid.strokeOpacity}
                  strokeDasharray={grid.strokeDasharray}
                  numTicks={4}
                />

                <g clipPath={`url(#${clipId})`}>
                  <AreaClosed
                    data={visibleData}
                    x={(d) => xScale(getDate(d)) ?? 0}
                    y={(d) => navScale(getNav(d)) ?? 0}
                    yScale={navScale}
                    curve={curveMonotoneX}
                    fill={`url(#${gradientId})`}
                  />
                  <LinePath
                    data={visibleData}
                    x={(d) => xScale(getDate(d)) ?? 0}
                    y={(d) => navScale(getNav(d)) ?? 0}
                    curve={curveMonotoneX}
                    stroke={nav.lineColor}
                    strokeWidth={nav.lineWidth}
                  />
                </g>

              </>
            )}

            {/* Divider line */}
            <line
              x1={0}
              y1={navHeight + gapHeight / 2}
              x2={innerWidth}
              y2={navHeight + gapHeight / 2}
              stroke={divider.stroke}
              strokeWidth={divider.strokeWidth}
            />

            {/* === Drawdown section === */}
            {showDrawdown && (
              <Group top={navHeight + gapHeight}>
                <GridRows
                  scale={ddScale}
                  width={innerWidth}
                  stroke={grid.stroke}
                  strokeOpacity={grid.strokeOpacity}
                  strokeDasharray={grid.strokeDasharray}
                  numTicks={3}
                />

                <g clipPath={`url(#${clipId})`}>
                  <AreaClosed
                    data={visibleData}
                    x={(d) => xScale(getDate(d)) ?? 0}
                    y={(d) => ddScale(getDrawdown(d)) ?? 0}
                    yScale={ddScale}
                    curve={curveMonotoneX}
                    fill={drawdown.fillColor}
                    fillOpacity={drawdown.fillOpacity}
                  />
                  <LinePath
                    data={visibleData}
                    x={(d) => xScale(getDate(d)) ?? 0}
                    y={(d) => ddScale(getDrawdown(d)) ?? 0}
                    curve={curveMonotoneX}
                    stroke={drawdown.lineColor}
                    strokeWidth={drawdown.lineWidth}
                  />
                </g>

                {/* Zero line for drawdown */}
                <line
                  x1={0}
                  y1={ddScale(0)}
                  x2={innerWidth}
                  y2={ddScale(0)}
                  stroke={axis.baselineStroke}
                  strokeWidth={axis.baselineWidth}
                />

                <SmartAxisRight
                  left={innerWidth}
                  scale={ddScale}
                  numTicks={3}
                  marginRight={margin.right}
                  stroke={axis.stroke}
                  tickStroke={axis.tickStroke}
                  tickLength={axis.tickLength}
                  hideAxisLine
                  hideTicks
                  tickFormat={(v: any) => `${Number(v).toFixed(0)}%`}
                  tickLabelProps={{
                    fill: axis.tickLabelColor,
                    fontSize: axis.tickLabelFontSize,
                    fontFamily: axis.tickLabelFontFamily,
                    textAnchor: 'start' as const,
                    dx: '0.4em',
                    dy: '0.25em',
                  }}
                />
              </Group>
            )}

            {/* Tooltip hover overlay */}
            {visibleData.map((d, i) => {
              const x = xScale(getDate(d)) ?? 0;
              return (
                <rect
                  key={`hover-${uid}-${i}`}
                  x={x - innerWidth / visibleData.length / 2}
                  y={0}
                  width={innerWidth / visibleData.length}
                  height={innerHeight}
                  fill="transparent"
                  onMouseMove={(e) =>
                    handleMouseMove(e, i, {
                      label: d.label,
                      nav: getNav(d),
                      drawdown: getDrawdown(d),
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'crosshair' }}
                />
              );
            })}

            {/* Zoom wheel overlay */}
            <rect
              width={innerWidth}
              height={innerHeight}
              fill="transparent"
              pointerEvents="all"
              onWheel={zoom.handleZoomWheel}
              style={{ cursor: zoom.isZoomed ? 'grab' : undefined }}
            />

            {/* AxisZoomStrip */}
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
                  if (typeof v === 'string') {
                    const parsed = new Date(v);
                    return isNaN(parsed.getTime()) ? null : (xScale(parsed) ?? null);
                  }
                  return null;
                },
                resolveY: (v) => navScale(v) ?? null,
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
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
              <div>NAV: ${data.nav.toLocaleString()}</div>
              <div>Drawdown: {data.drawdown.toFixed(2)}%</div>
            </>
          )}
        </ChartTooltip>
      </div>
    </div>
  );
}
