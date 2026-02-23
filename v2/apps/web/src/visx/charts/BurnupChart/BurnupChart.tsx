import React, { useCallback } from 'react';
import { AreaClosed, LinePath } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scalePoint, scaleLinear } from '@visx/scale';
import { motion } from 'framer-motion';
import { getDay, getCompleted, getScope, resolveData } from './BurnupChart.data';
import type { BurnupDatum } from './BurnupChart.data';
import { createBurnupStyles } from './BurnupChart.styles';
import { createBurnupMotion, clipTransition as __clipTransition_default, clipVariants as __clipVariants_default, dotVariants as __dotVariants_default } from './BurnupChart.motion';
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

type SeriesKey = 'completed' | 'scope';
const seriesKeys: SeriesKey[] = ['completed', 'scope'];

export function BurnupChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createBurnupStyles,
    createMotion: createBurnupMotion,
    styleOverrides,
    motionOverrides,
  });
  const inView = useChartInView();
  const clipTransition = (motionResult?.clipTransition ?? __clipTransition_default) as typeof __clipTransition_default;
  const clipVariants = (motionResult?.clipVariants ?? __clipVariants_default) as typeof __clipVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;

  const { data, yMax: __yMax } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const formatYValue = React.useMemo(
    () => createValueFormatter(__yMax),
    [__yMax],
  );

  const { isVisible, toggleSeries } = useSeriesToggle(seriesKeys);
  const { chartWidth, chartHeight } = useChartLegend({ width, height, position: 'top' });
  const { margin, axis, grid } = mergedStyles;
  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<BurnupDatum>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const clipId = `burnup-clip-${uid}`;
  const days = data.map(getDay);
  const xScale = scalePoint({ domain: days, range: [0, innerWidth], padding: 0.5 });
  const yDomain = padDomainFromZero(__yMax, 0.1);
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
      const px = xScale(getDay(data[i])) ?? 0;
      const dist = Math.abs(px - chartX);
      if (dist < nearestDist) { nearestDist = dist; nearestIdx = i; }
    }
    handleMouseMove(event, nearestIdx, data[nearestIdx]);
  }, [data, xScale, margin.left, handleMouseMove]);

  const tooltipDatum = tooltipProps.tooltipData;

  const legendItems: LegendItem[] = [
    { key: 'completed', label: mergedStyles.series.completed.label, color: mergedStyles.series.completed.color, shape: 'square' as const },
    { key: 'scope', label: mergedStyles.series.scope.label, color: mergedStyles.series.scope.color, shape: 'dashed-line' as const },
  ];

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
          {/* Remaining region between scope and completed */}
          {isVisible('completed') && isVisible('scope') && (
            <AreaClosed
              data={data}
              x={(d) => xScale(getDay(d)) ?? 0}
              y0={(d) => yScale(getCompleted(d)) ?? 0}
              y1={(d) => yScale(getScope(d)) ?? 0}
              yScale={yScale}
              curve={curveMonotoneX}
              fill={mergedStyles.remainingFill.fill}
              fillOpacity={mergedStyles.remainingFill.fillOpacity}
            />
          )}

          {/* Completed area fill */}
          {isVisible('completed') && (
            <AreaClosed
              data={data}
              x={(d) => xScale(getDay(d)) ?? 0}
              y={(d) => yScale(getCompleted(d)) ?? 0}
              yScale={yScale}
              curve={curveMonotoneX}
              fill={mergedStyles.completedArea.fill}
              fillOpacity={mergedStyles.completedArea.fillOpacity}
            />
          )}

          {/* Scope line (dashed) */}
          {isVisible('scope') && (
            <LinePath
              data={data}
              x={(d) => xScale(getDay(d)) ?? 0}
              y={(d) => yScale(getScope(d)) ?? 0}
              curve={curveMonotoneX}
              stroke={mergedStyles.scopeLine.stroke}
              strokeWidth={mergedStyles.scopeLine.strokeWidth}
              strokeDasharray={mergedStyles.scopeLine.strokeDasharray}
            />
          )}

          {/* Completed line */}
          {isVisible('completed') && (
            <LinePath
              data={data}
              x={(d) => xScale(getDay(d)) ?? 0}
              y={(d) => yScale(getCompleted(d)) ?? 0}
              curve={curveMonotoneX}
              stroke={mergedStyles.completedLine.stroke}
              strokeWidth={mergedStyles.completedLine.strokeWidth}
            />
          )}

          {/* Data point dots */}
          {isVisible('completed') && data.map((d, i) => (
            <AnimatedElement
              key={`dot-${i}`}
              animate={animate}
              element="circle"
              cx={xScale(getDay(d)) ?? 0}
              cy={yScale(getCompleted(d)) ?? 0}
              r={mergedStyles.dot.r}
              fill={mergedStyles.dot.fill}
              variants={dotVariants}
              custom={i}
            />
          ))}
        </g>

        {/* Tooltip crosshair */}
        {tooltipProps.tooltipOpen && tooltipDatum && (
          <>
            <line
              x1={xScale(getDay(tooltipDatum))}
              x2={xScale(getDay(tooltipDatum))}
              y1={0}
              y2={innerHeight}
              stroke={mergedStyles.completedLine.stroke}
              strokeWidth={1}
              strokeDasharray="4,4"
              strokeOpacity={0.5}
              pointerEvents="none"
            />
            {isVisible('completed') && (
              <circle
                cx={xScale(getDay(tooltipDatum))}
                cy={yScale(getCompleted(tooltipDatum))}
                r={6}
                fill={mergedStyles.series.completed.color}
                stroke={tokens.colors.surface}
                strokeWidth={2}
                pointerEvents="none"
              />
            )}
            {isVisible('scope') && (
              <circle
                cx={xScale(getDay(tooltipDatum))}
                cy={yScale(getScope(tooltipDatum))}
                r={5}
                fill={mergedStyles.series.scope.color}
                stroke={tokens.colors.surface}
                strokeWidth={2}
                pointerEvents="none"
              />
            )}
          </>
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
          const remaining = getScope(d) - getCompleted(d);
          return (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{getDay(d)}</div>
              {isVisible('completed') && (
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', backgroundColor: mergedStyles.series.completed.color }} />
                    Completed
                  </span>
                  <strong>{formatYValue(getCompleted(d))}</strong>
                </div>
              )}
              {isVisible('scope') && (
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', backgroundColor: mergedStyles.series.scope.color }} />
                    Scope
                  </span>
                  <strong>{formatYValue(getScope(d))}</strong>
                </div>
              )}
              <div style={{ marginTop: 4, fontSize: 11, color: tokens.colors.textMuted }}>
                {remaining > 0 ? `${remaining} pts remaining` : 'Sprint complete'}
              </div>
            </>
          );
        }}
      </ChartTooltip>
    </div>
  );
}
