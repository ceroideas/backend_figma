import React, { useCallback } from 'react';
import { AreaClosed, LinePath } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scalePoint, scaleLinear } from '@visx/scale';
import { motion } from 'framer-motion';
import { getDay, getRemaining, getIdeal, resolveData } from './BurndownChart.data';
import type { BurndownDatum } from './BurndownChart.data';
import { createBurndownStyles } from './BurndownChart.styles';
import { createBurndownMotion, clipTransition as __clipTransition_default, clipVariants as __clipVariants_default, dotVariants as __dotVariants_default } from './BurndownChart.motion';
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

type SeriesKey = 'remaining' | 'ideal';
const seriesKeys: SeriesKey[] = ['remaining', 'ideal'];

export function BurndownChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createBurndownStyles,
    createMotion: createBurndownMotion,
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
    useChartTooltip<BurndownDatum>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const clipId = `burndown-clip-${uid}`;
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
    // Find nearest day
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
    { key: 'remaining', label: mergedStyles.series.remaining.label, color: mergedStyles.series.remaining.color, shape: 'line' as const },
    { key: 'ideal', label: mergedStyles.series.ideal.label, color: mergedStyles.series.ideal.color, shape: 'dashed-line' as const },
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
          {/* Area fill under actual remaining line */}
          {isVisible('remaining') && (
            <AreaClosed
              data={data}
              x={(d) => xScale(getDay(d)) ?? 0}
              y={(d) => yScale(getRemaining(d)) ?? 0}
              yScale={yScale}
              curve={curveMonotoneX}
              fill={mergedStyles.fillColor}
              fillOpacity={mergedStyles.fillOpacity}
            />
          )}

          {/* Ideal trajectory line (dashed) */}
          {isVisible('ideal') && (
            <LinePath
              data={data}
              x={(d) => xScale(getDay(d)) ?? 0}
              y={(d) => yScale(getIdeal(d)) ?? 0}
              curve={curveMonotoneX}
              stroke={mergedStyles.idealLine.stroke}
              strokeWidth={mergedStyles.idealLine.strokeWidth}
              strokeDasharray={mergedStyles.idealLine.strokeDasharray}
            />
          )}

          {/* Actual remaining line */}
          {isVisible('remaining') && (
            <LinePath
              data={data}
              x={(d) => xScale(getDay(d)) ?? 0}
              y={(d) => yScale(getRemaining(d)) ?? 0}
              curve={curveMonotoneX}
              stroke={mergedStyles.actualLine.stroke}
              strokeWidth={mergedStyles.actualLine.strokeWidth}
            />
          )}

          {/* Data point dots */}
          {isVisible('remaining') && data.map((d, i) => (
            <AnimatedElement
              key={`dot-${i}`}
              animate={animate}
              element="circle"
              cx={xScale(getDay(d)) ?? 0}
              cy={yScale(getRemaining(d)) ?? 0}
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
              stroke={mergedStyles.actualLine.stroke}
              strokeWidth={1}
              strokeDasharray="4,4"
              strokeOpacity={0.5}
              pointerEvents="none"
            />
            <circle
              cx={xScale(getDay(tooltipDatum))}
              cy={yScale(getRemaining(tooltipDatum))}
              r={6}
              fill={mergedStyles.series.remaining.color}
              stroke={tokens.colors.surface}
              strokeWidth={2}
              pointerEvents="none"
            />
            {isVisible('ideal') && (
              <circle
                cx={xScale(getDay(tooltipDatum))}
                cy={yScale(getIdeal(tooltipDatum))}
                r={5}
                fill={mergedStyles.series.ideal.color}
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
          const delta = getRemaining(d) - getIdeal(d);
          return (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{getDay(d)}</div>
              {isVisible('remaining') && (
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', backgroundColor: mergedStyles.series.remaining.color }} />
                    Remaining
                  </span>
                  <strong>{formatYValue(getRemaining(d))}</strong>
                </div>
              )}
              {isVisible('ideal') && (
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', backgroundColor: mergedStyles.series.ideal.color }} />
                    Ideal
                  </span>
                  <strong>{formatYValue(getIdeal(d))}</strong>
                </div>
              )}
              <div style={{ marginTop: 4, fontSize: 11, color: delta > 0 ? tokens.colors.negative : tokens.colors.positive }}>
                {delta > 0 ? `${delta} pts behind` : delta < 0 ? `${Math.abs(delta)} pts ahead` : 'On track'}
              </div>
            </>
          );
        }}
      </ChartTooltip>
    </div>
  );
}
