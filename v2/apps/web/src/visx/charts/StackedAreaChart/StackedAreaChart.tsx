import React from 'react';
import { AreaClosed, Bar, Stack } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scaleTime, scaleLinear } from '@visx/scale';
import { localPoint } from '@visx/event';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip, CartesianFrame, AnimatedElement } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getX, keys as defaultKeys, resolveData } from './StackedAreaChart.data';
import type { StackedAreaDatum, SourceKey } from './StackedAreaChart.data';
import { createStackedAreaStyles } from './StackedAreaChart.styles';
import { seriesPalette } from '@core/theme';
import { createStackedAreaChartMotion, clipTransition as __clipTransition_default } from './StackedAreaChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { bisector } from 'd3-array';
import { useSeriesToggle } from '@core/hooks';
import { useZoomableChart } from '@core/hooks';
import { InteractiveLegend } from '@core/components';
import type { LegendItem } from '@core/components';
import { AxisZoomStrip } from '@core/components';
import { ZoomControls } from '@core/components';

const bisectDate = bisector<StackedAreaDatum, Date>((d) => d.date).left;

const sourceLabels: Record<SourceKey, string> = {
  direct: 'Direct',
  organic: 'Organic',
  social: 'Social',
  referral: 'Referral',
};

interface TooltipData {
  datum: StackedAreaDatum;
  x: number;
}

export function StackedAreaChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createStackedAreaStyles,
    createMotion: createStackedAreaChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const clipTransition = motionResult?.clipTransition ?? __clipTransition_default;
  const resolved = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const __data = resolved.stackedAreaData;
  const { xDomain, yDomain } = resolved;
  const activeKeys = resolved.keys ?? defaultKeys;
  const clipId = `stacked-area-clip-${uid}`;
  const { margin, axis, grid } = mergedStyles;

  const { isVisible, visibleKeys, toggleSeries } = useSeriesToggle(activeKeys);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });
  const layers = mergedStyles.layers as Record<string, { fill: string; opacity: number }>;
  const legendItems: LegendItem[] = activeKeys.map((key, i) => ({
    key,
    label: sourceLabels[key as SourceKey] ?? key,
    color: layers[key]?.fill ?? seriesPalette[i % seriesPalette.length],
  }));

  const { handleMouseLeave, tooltipProps, showTooltip } =
    useChartTooltip<TooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const fullXDomain: [number, number] = [xDomain[0].getTime(), xDomain[1].getTime()];
  const innerWidth = chartWidth - margin.left - margin.right;
  const { zoomDomain, isZoomed, resetZoom, handlePan, filterData, fullDomain: resolvedFullDomain, handleStripBrush, handleZoomWheel, zoomContainerRef, scalesRef, zoomIn, zoomOut } = useZoomableChart({ fullXDomain, innerWidth });
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const zoomedXDomain = zoomDomain ? [new Date(zoomDomain[0]), new Date(zoomDomain[1])] : xDomain;

  const displayData = filterData(__data, (d) => getX(d).getTime());

  const visibleYMax = Math.max(
    ...displayData.map((d) => visibleKeys.reduce((sum, k) => sum + (Number(d[k]) || 0), 0))
  ) * 1.05;

  const xScale = scaleTime({ domain: zoomedXDomain, range: [0, innerWidth] });
  scalesRef.current = { xScale };
  const yScale = scaleLinear({ domain: [0, visibleYMax], range: [innerHeight, 0], nice: true });

  const tickCount = Math.max(2, Math.floor(innerWidth / 80));

  const handleTooltip = (event: React.TouchEvent<SVGRectElement> | React.MouseEvent<SVGRectElement>) => {
    const coords = localPoint(event);
    if (!coords) return;
    const chartX = coords.x - margin.left;
    const x0 = xScale.invert(chartX);
    const index = bisectDate(displayData, x0, 1);
    const d0 = displayData[index - 1];
    const d1 = displayData[index];
    let datum = d0;
    if (d1 && getX(d1)) {
      datum = x0.valueOf() - getX(d0).valueOf() > getX(d1).valueOf() - x0.valueOf() ? d1 : d0;
    }
    if (!datum) return;
    showTooltip({
      tooltipData: { datum, x: xScale(getX(datum)) },
      tooltipLeft: xScale(getX(datum)) + margin.left,
      tooltipTop: margin.top + innerHeight / 2,
    });
  };


  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection, width, height }} onTouchStart={markTouch}>
      <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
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
          numTicksY={5}
          tickFormatX={(v) => {
            const d = v as Date;
            return d.toLocaleDateString('en', { month: 'short' });
          }}
          tickFormatY={(v) => `${((v as number) / 1000).toFixed(0)}k`}
          onLabelTooltip={onLabelTooltip}
        >
            <defs>
              <clipPath id={clipId}>
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={0}
                  y={0}
                  height={innerHeight + margin.top}
                  width={innerWidth + margin.right}
                  transition={clipTransition}
                  variants={{
                    hidden: { width: 0 },
                    visible: { width: innerWidth + margin.right },
                  }}
                />
              </clipPath>
            </defs>
            <g clipPath={`url(#${clipId})`}>
              <Stack
                data={displayData}
                keys={visibleKeys}
                x={(d) => xScale(getX(d.data)) ?? 0}
                y0={(d) => yScale(d[0]) ?? 0}
                y1={(d) => yScale(d[1]) ?? 0}
              >
                {({ stacks }) =>
                  stacks.map((stack) => (
                    <AreaClosed
                      key={`stack-${stack.key}`}
                      data={stack}
                      x={(d) => xScale(getX(d.data)) ?? 0}
                      y0={(d) => yScale(d[0]) ?? 0}
                      y1={(d) => yScale(d[1]) ?? 0}
                      yScale={yScale}
                      curve={curveMonotoneX}
                      fill={layers[stack.key]?.fill ?? seriesPalette[activeKeys.indexOf(stack.key) % seriesPalette.length]}
                      fillOpacity={layers[stack.key]?.opacity ?? 0.7}
                    />
                  ))
                }
              </Stack>
            </g>

            {/* Tooltip crosshair */}
            {tooltipProps.tooltipOpen && tooltipProps.tooltipData && (
              <line
                x1={tooltipProps.tooltipData.x}
                x2={tooltipProps.tooltipData.x}
                y1={0}
                y2={innerHeight}
                stroke={mergedStyles.crosshair.stroke}
                strokeWidth={mergedStyles.crosshair.strokeWidth}
                strokeDasharray={mergedStyles.crosshair.strokeDasharray}
                strokeOpacity={mergedStyles.crosshair.opacity}
                pointerEvents="none"
              />
            )}

            {/* Annotations */}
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

            {/* Transparent overlay for mouse events + wheel zoom */}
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

        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                {getX(data.datum).toLocaleDateString('en', { month: 'short', year: 'numeric' })}
              </div>
              {activeKeys.filter((k) => isVisible(k)).map((key) => (
                <div key={key} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 2 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      style={{
                        display: 'inline-block',
                        width: 8,
                        height: 8,
                        backgroundColor: layers[key]?.fill ?? seriesPalette[activeKeys.indexOf(key) % seriesPalette.length],
                        opacity: layers[key]?.opacity ?? 0.8,
                      }}
                    />
                    {sourceLabels[key as SourceKey] ?? key}:
                  </span>
                  <strong>{Number(data.datum[key] ?? 0).toLocaleString()}</strong>
                </div>
              ))}
              <div style={{ marginTop: 6, paddingTop: 6, borderTop: `1px solid ${tokens.colors.border}`, display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span>Total:</span>
                <strong>
                  {activeKeys.reduce((sum, k) => sum + (Number(data.datum[k]) || 0), 0).toLocaleString()}
                </strong>
              </div>
            </>
          )}
        </ChartTooltip>
      </div>

      <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} />
    </div>
  );
}
