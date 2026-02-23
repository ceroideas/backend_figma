import React from 'react';
import { AreaClosed, LinePath, Bar } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scaleTime, scaleLinear } from '@visx/scale';
import { localPoint } from '@visx/event';
import { motion } from 'framer-motion';
import { bisector } from 'd3-array';
import { useChartInView } from '@core/motion';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { useZoomableChart } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { InteractiveLegend } from '@core/components';
import { ZoomControls } from '@core/components';
import { AxisZoomStrip } from '@core/components';
import { AnnotationLayer } from '@core/components';
import { resolveData } from './NDRChart.data';
import type { NDRDatum } from './NDRChart.data';
import { createNDRStyles } from './NDRChart.styles';
import { createNDRChartMotion, clipTransition as __clipTransition_default, fadeVariants as __fadeVariants_default } from './NDRChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';

interface NDRTooltipData {
  datum: NDRDatum;
  x: number;
}

const bisectDate = bisector<NDRDatum, Date>((d) => d.date).left;

const SERIES_KEYS = ['grossRetention', 'expansion', 'contraction', 'ndr'] as const;
type NDRSeriesKey = typeof SERIES_KEYS[number];

export function NDRChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createNDRStyles,
    createMotion: createNDRChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const inView = useChartInView();
  const clipTransition = (motionResult?.clipTransition ?? __clipTransition_default) as typeof __clipTransition_default;
  const fadeVariants = (motionResult?.fadeVariants ?? __fadeVariants_default) as typeof __fadeVariants_default;

  const { ndrData: __data, currentNDR, yDomainMax, yDomainMin } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, layers, contraction, ndrLine, referenceLine, annotation, annotationLabel } = mergedStyles;

  const { showTooltip, hideTooltip, tooltipProps } =
    useChartTooltip<NDRTooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();
  const { hiddenSeries, toggleSeries, isVisible } = useSeriesToggle<NDRSeriesKey>([...SERIES_KEYS]);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });

  const clipId = `ndr-clip-${uid}`;

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const fullXDomain: [number, number] = [__data[0].date.getTime(), __data[__data.length - 1].date.getTime()];
  const zoom = useZoomableChart({ fullXDomain, innerWidth });

  const visibleData = zoom.filterData(__data, (d) => d.date.getTime());

  const xDomain = zoom.zoomDomain
    ? [new Date(zoom.zoomDomain[0]), new Date(zoom.zoomDomain[1])] as [Date, Date]
    : [visibleData[0].date, visibleData[visibleData.length - 1].date] as [Date, Date];

  const xScale = scaleTime({
    domain: xDomain,
    range: [0, innerWidth],
  });

  const yScale = scaleLinear({
    domain: [yDomainMin, yDomainMax],
    range: [innerHeight, 0],
    nice: true,
  });

  zoom.scalesRef.current = { xScale };

  const refLineY = yScale(100);

  const handleTooltip = (event: React.TouchEvent<SVGRectElement> | React.MouseEvent<SVGRectElement>) => {
    const coords = localPoint(event);
    if (!coords) return;
    const chartX = coords.x - margin.left;
    const x0 = xScale.invert(chartX);
    const index = bisectDate(visibleData, x0, 1);
    const d0 = visibleData[index - 1];
    const d1 = visibleData[index];
    let datum = d0;
    if (d1 && d1.date) {
      datum = x0.valueOf() - d0.date.valueOf() > d1.date.valueOf() - x0.valueOf() ? d1 : d0;
    }
    if (!datum) return;
    showTooltip({
      tooltipData: { datum, x: xScale(datum.date) },
      tooltipLeft: xScale(datum.date) + margin.left,
      tooltipTop: margin.top + innerHeight / 2,
    });
  };

  const legendItems = [
    { key: 'grossRetention', label: 'Gross Retention', color: layers.grossRetention.fill },
    { key: 'expansion', label: 'Expansion', color: layers.expansion.fill },
    { key: 'contraction', label: 'Contraction', color: contraction.fill },
    { key: 'ndr', label: 'NDR', color: ndrLine.stroke, shape: 'line' as const },
  ];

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
          svgRef={zoom.zoomContainerRef as React.Ref<SVGSVGElement>}
          numTicksX={6}
          numTicksY={6}
          tickFormatX={((v: unknown) => {
            const d = v as Date;
            return d.toLocaleDateString('en', { month: 'short' });
          }) as (v: unknown) => string}
          tickFormatY={((v: unknown) => `${v}%`) as (v: unknown) => string}
          onLabelTooltip={onLabelTooltip}
        >
          <defs>
            <clipPath id={clipId}>
              {animate ? (
                <motion.rect
                  x={0}
                  y={0}
                  height={innerHeight + margin.top + margin.bottom}
                  initial={{ width: 0 }}
                  animate={inView ? { width: innerWidth + margin.right } : { width: 0 }}
                  transition={clipTransition}
                />
              ) : (
                <rect x={0} y={0} width={innerWidth + margin.right} height={innerHeight + margin.top + margin.bottom} />
              )}
            </clipPath>
          </defs>

            <g clipPath={`url(#${clipId})`}>
              {/* Gross Retention area (bottom layer) */}
              {isVisible('grossRetention') && (
                <AreaClosed
                  data={visibleData}
                  x={(d) => xScale(d.date) ?? 0}
                  y={(d) => yScale(d.grossRetention) ?? 0}
                  yScale={yScale}
                  curve={curveMonotoneX}
                  fill={layers.grossRetention.fill}
                  fillOpacity={layers.grossRetention.opacity}
                />
              )}

              {/* Expansion area (stacked on top of gross retention) */}
              {isVisible('expansion') && (
                <AreaClosed
                  data={visibleData}
                  x={(d) => xScale(d.date) ?? 0}
                  y={(d) => yScale(d.grossRetention + d.expansion) ?? 0}
                  y0={(d) => yScale(d.grossRetention) ?? 0}
                  yScale={yScale}
                  curve={curveMonotoneX}
                  fill={layers.expansion.fill}
                  fillOpacity={layers.expansion.opacity}
                />
              )}

              {/* Contraction area (below baseline at 0) */}
              {isVisible('contraction') && (
                <AreaClosed
                  data={visibleData}
                  x={(d) => xScale(d.date) ?? 0}
                  y={(d) => yScale(-d.contraction) ?? 0}
                  yScale={yScale}
                  curve={curveMonotoneX}
                  fill={contraction.fill}
                  fillOpacity={contraction.opacity}
                />
              )}

              {/* NDR line overlay */}
              {isVisible('ndr') && (
                <>
                  <LinePath
                    data={visibleData}
                    x={(d) => xScale(d.date) ?? 0}
                    y={(d) => yScale(d.ndr) ?? 0}
                    curve={curveMonotoneX}
                    stroke={ndrLine.stroke}
                    strokeWidth={ndrLine.strokeWidth}
                    fill="none"
                  />
                  {visibleData.map((d, i) => (
                    <circle
                      key={`ndr-dot-${uid}-${i}`}
                      cx={xScale(d.date) ?? 0}
                      cy={yScale(d.ndr) ?? 0}
                      r={3}
                      fill={ndrLine.stroke}
                      stroke={tokens.colors.surface}
                      strokeWidth={1.5}
                    />
                  ))}
                </>
              )}
            </g>

            {/* 100% reference line */}
            <line
              x1={0}
              y1={refLineY}
              x2={innerWidth}
              y2={refLineY}
              stroke={referenceLine.stroke}
              strokeWidth={referenceLine.strokeWidth}
              strokeDasharray={referenceLine.strokeDasharray}
            />
            <text
              x={innerWidth + 4}
              y={refLineY + 4}
              fill={referenceLine.stroke}
              fontSize={10}
              fontFamily={annotationLabel.fontFamily}
            >
              100%
            </text>

            {/* Tooltip crosshair */}
            {tooltipProps.tooltipOpen && tooltipProps.tooltipData && (
              <line
                x1={tooltipProps.tooltipData.x}
                x2={tooltipProps.tooltipData.x}
                y1={0}
                y2={innerHeight}
                stroke={referenceLine.stroke}
                strokeWidth={1}
                strokeDasharray="4,4"
                strokeOpacity={0.6}
                pointerEvents="none"
              />
            )}

            {/* Transparent overlay for mouse events */}
            <Bar
              x={0}
              y={0}
              width={innerWidth}
              height={innerHeight}
              fill="transparent"
              onMouseMove={handleTooltip}
              onMouseLeave={() => hideTooltip()}
              onTouchStart={handleTooltip}
              onTouchMove={handleTooltip}
              onWheel={zoom.handleZoomWheel}
            />

            {/* NDR annotation */}
            <AnimatedElement
              animate={animate}
              element="g"
              variants={fadeVariants}
            >
              <text
                x={innerWidth - 8}
                y={yScale(currentNDR) - 16}
                textAnchor="end"
                fill={annotation.fill}
                fontSize={annotation.fontSize}
                fontFamily={annotation.fontFamily}
                fontWeight={annotation.fontWeight}
              >
                NDR: {currentNDR}%
              </text>
            </AnimatedElement>

            {/* Annotations */}
            {annotations && annotations.length > 0 && (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'cartesian',
                innerWidth,
                innerHeight,
                resolveX: (v) => {
                  if (typeof v === 'number') return xScale(new Date(v)) ?? null;
                  if (typeof v === 'string') {
                    const d = new Date(v);
                    return isNaN(d.getTime()) ? null : xScale(d) ?? null;
                  }
                  return null;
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

            <AxisZoomStrip
              innerWidth={innerWidth}
              innerHeight={innerHeight}
              zoomDomain={zoom.zoomDomain}
              fullDomain={zoom.fullDomain!}
              onBrushEnd={zoom.handleStripBrush}
              onPan={zoom.handlePan}
              onReset={zoom.resetZoom}
            />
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
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.datum.month}</div>
              {isVisible('grossRetention') && (
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ display: 'inline-block', width: 8, height: 8, backgroundColor: layers.grossRetention.fill }} />
                    Gross Ret:
                  </span>
                  <strong>{data.datum.grossRetention}%</strong>
                </div>
              )}
              {isVisible('expansion') && (
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ display: 'inline-block', width: 8, height: 8, backgroundColor: layers.expansion.fill }} />
                    Expansion:
                  </span>
                  <strong>{data.datum.expansion}%</strong>
                </div>
              )}
              {isVisible('contraction') && (
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ display: 'inline-block', width: 8, height: 8, backgroundColor: contraction.fill }} />
                    Contraction:
                  </span>
                  <strong>{data.datum.contraction}%</strong>
                </div>
              )}
              {isVisible('ndr') && (
                <div style={{ marginTop: 4, paddingTop: 4, borderTop: `1px solid ${tokens.colors.border}`, display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', backgroundColor: ndrLine.stroke }} />
                    NDR:
                  </span>
                  <strong>{data.datum.ndr}%</strong>
                </div>
              )}
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={legendItems}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="square"
        position="right"
      />
    </div>
  );
}
