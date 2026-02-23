import React, { useCallback } from 'react';
import { AreaClosed } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scalePoint, scaleLinear } from '@visx/scale';
import { motion } from 'framer-motion';
import { stack, stackOrderReverse, stackOffsetNone } from 'd3-shape';
import { getDate, flowStateKeys, flowStateLabels, resolveData } from './CumulativeFlowDiagram.data';
import type { CumulativeFlowDatum, FlowStateKey } from './CumulativeFlowDiagram.data';
import { createCumulativeFlowStyles } from './CumulativeFlowDiagram.styles';
import { createCumulativeFlowMotion, clipTransition as __clipTransition_default, clipVariants as __clipVariants_default } from './CumulativeFlowDiagram.motion';
import { createValueFormatter } from '@core/utils';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { CartesianFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { ChartTooltip } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { useChartInView } from '@core/motion';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import type { LegendItem } from '@core/components';
import { padDomainFromZero } from '@core/utils/domainPad';

export function CumulativeFlowDiagram({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createCumulativeFlowStyles,
    createMotion: createCumulativeFlowMotion,
    styleOverrides,
    motionOverrides,
  });
  const inView = useChartInView();
  const clipTransition = (motionResult?.clipTransition ?? __clipTransition_default) as typeof __clipTransition_default;
  const clipVariants = (motionResult?.clipVariants ?? __clipVariants_default) as typeof __clipVariants_default;

  const { data, yMax: __yMax } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const formatYValue = React.useMemo(
    () => createValueFormatter(__yMax),
    [__yMax],
  );

  const { isVisible, visibleKeys, toggleSeries } = useSeriesToggle(flowStateKeys);
  const { chartWidth, chartHeight } = useChartLegend({ width, height, position: 'top' });
  const { margin, axis, grid } = mergedStyles;
  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<CumulativeFlowDatum>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const clipId = `cfd-clip-${uid}`;
  const dates = data.map(getDate);
  const xScale = scalePoint({ domain: dates, range: [0, innerWidth], padding: 0.5 });

  // Compute stack
  const stackGenerator = stack<CumulativeFlowDatum, FlowStateKey>()
    .keys(visibleKeys as FlowStateKey[])
    .order(stackOrderReverse)
    .offset(stackOffsetNone);

  const stackedData = stackGenerator(data);

  const stackMax = Math.max(
    ...data.map(d => visibleKeys.reduce((sum, k) => sum + (d[k as keyof CumulativeFlowDatum] as number || 0), 0)),
  );
  const yDomain = padDomainFromZero(stackMax, 0.05);
  const yScale = scaleLinear({ domain: yDomain, range: [innerHeight, 0], nice: true });

  const handleTooltip = useCallback((event: React.MouseEvent<SVGRectElement>) => {
    const svg = event.currentTarget.ownerSVGElement;
    if (!svg) return;
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const ctm = svg.getScreenCTM()?.inverse();
    if (!ctm) return;
    const svgPoint = point.matrixTransform(ctm);
    const chartX = svgPoint.x - margin.left;
    let nearestIdx = 0;
    let nearestDist = Infinity;
    for (let i = 0; i < data.length; i++) {
      const px = xScale(getDate(data[i])) ?? 0;
      const dist = Math.abs(px - chartX);
      if (dist < nearestDist) { nearestDist = dist; nearestIdx = i; }
    }
    handleMouseMove(event, nearestIdx, data[nearestIdx]);
  }, [data, xScale, margin.left, handleMouseMove]);

  const tooltipDatum = tooltipProps.tooltipData;

  const areas = mergedStyles.areas as Record<string, { fill: string; fillOpacity: number }>;
  const legendItems: LegendItem[] = flowStateKeys.map((key) => ({
    key,
    label: flowStateLabels[key],
    color: areas[key]?.fill ?? '#888',
  }));

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} position="top" />
      <CartesianFrame
        width={chartWidth}
        height={chartHeight}
        margin={margin}
        xScale={xScale}
        yScale={yScale}
        axis={axis}
        grid={grid}
        useSmartAxis
        numTicksY={5}
        tickFormatY={formatYValue as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
        <defs>
          <clipPath id={clipId}>
            {animate ? (
              <motion.rect
                x={0} y={0}
                height={innerHeight + margin.top}
                variants={clipVariants}
                initial="hidden"
                animate={inView ? 'visible' : 'hidden'}
                transition={clipTransition}
                style={{ width: innerWidth + margin.right }}
              />
            ) : (
              <rect x={0} y={0} width={innerWidth + margin.right} height={innerHeight + margin.top} />
            )}
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          {stackedData.map((layer) => (
            <AreaClosed
              key={`layer-${layer.key}`}
              data={layer}
              x={(d) => xScale(getDate(d.data)) ?? 0}
              y0={(d) => yScale(d[0]) ?? 0}
              y1={(d) => yScale(d[1]) ?? 0}
              yScale={yScale}
              curve={curveMonotoneX}
              fill={areas[layer.key]?.fill ?? '#888'}
              fillOpacity={areas[layer.key]?.fillOpacity ?? 0.85}
              stroke={mergedStyles.areaStroke.stroke}
              strokeWidth={mergedStyles.areaStroke.strokeWidth}
            />
          ))}
        </g>

        {/* Tooltip crosshair */}
        {tooltipProps.tooltipOpen && tooltipDatum && (
          <line
            x1={xScale(getDate(tooltipDatum))}
            x2={xScale(getDate(tooltipDatum))}
            y1={0}
            y2={innerHeight}
            stroke={tokens.colors.textMuted}
            strokeWidth={1}
            strokeDasharray="4,4"
            strokeOpacity={0.5}
            pointerEvents="none"
          />
        )}

        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'cartesian',
            innerWidth,
            innerHeight,
            resolveX: (v) => xScale(String(v)) ?? null,
            resolveY: (v) => yScale(Number(v)) ?? null,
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

        {/* Transparent overlay for tooltip */}
        <rect
          x={0} y={0}
          width={innerWidth}
          height={innerHeight}
          fill="transparent"
          onMouseMove={handleTooltip}
          onMouseLeave={handleMouseLeave}
        />
      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />

      <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
        {(d) => {
          const total = flowStateKeys.reduce((sum, k) => sum + (d[k as keyof CumulativeFlowDatum] as number || 0), 0);
          return (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{getDate(d)}</div>
              {flowStateKeys.filter(k => isVisible(k)).map((key) => (
                <div key={key} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 2 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{
                      display: 'inline-block',
                      width: 8,
                      height: 8,
                      backgroundColor: areas[key]?.fill ?? '#888',
                      opacity: areas[key]?.fillOpacity ?? 0.85,
                    }} />
                    {flowStateLabels[key]}
                  </span>
                  <strong>{d[key as keyof CumulativeFlowDatum]}</strong>
                </div>
              ))}
              <div style={{ marginTop: 6, paddingTop: 6, borderTop: `1px solid ${tokens.colors.border}`, display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span>Total:</span>
                <strong>{total}</strong>
              </div>
            </>
          );
        }}
      </ChartTooltip>
    </div>
  );
}
