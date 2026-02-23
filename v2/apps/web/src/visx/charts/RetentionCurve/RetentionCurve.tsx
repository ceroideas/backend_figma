import React, { useCallback } from 'react';
import { LinePath } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scaleLinear } from '@visx/scale';
import { motion } from 'framer-motion';
import { getPeriod, getRetained, getCohort, resolveData } from './RetentionCurve.data';
import type { RetentionDatum } from './RetentionCurve.data';
import { createRetentionCurveStyles } from './RetentionCurve.styles';
import { createRetentionCurveMotion, clipVariants as __clipVariants_default, clipTransition as __clipTransition_default, dotVariants as __dotVariants_default } from './RetentionCurve.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { CartesianFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { ChartTooltip } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import type { LegendItem } from '@core/components';
import { useChartInView } from '@core/motion';

interface TooltipData {
  period: number;
  values: { cohort: string; retained: number; color: string }[];
}

export function RetentionCurve({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createRetentionCurveStyles,
    createMotion: createRetentionCurveMotion,
    styleOverrides,
    motionOverrides,
  });
  const inView = useChartInView();
  const clipVariants = (motionResult?.clipVariants ?? __clipVariants_default) as typeof __clipVariants_default;
  const clipTransitionFn = (motionResult?.clipTransition ?? __clipTransition_default) as typeof __clipTransition_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;

  const { data, cohorts, maxPeriod: __maxPeriod } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { isVisible, toggleSeries } = useSeriesToggle(cohorts);
  const { chartWidth, chartHeight } = useChartLegend({ width, height, position: 'top' });
  const { margin, axis, grid } = mergedStyles;
  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const seriesColors = mergedStyles.seriesColors as readonly string[];

  const xScale = scaleLinear({ domain: [0, __maxPeriod], range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: [0, 100], range: [innerHeight, 0], nice: true });

  // Group data by cohort
  const cohortData = React.useMemo(() => {
    const map = new Map<string, RetentionDatum[]>();
    for (const d of data) {
      const arr = map.get(getCohort(d)) ?? [];
      arr.push(d);
      map.set(getCohort(d), arr);
    }
    return map;
  }, [data]);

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
    const period = Math.round(xScale.invert(chartX));
    const clampedPeriod = Math.max(0, Math.min(__maxPeriod, period));

    const values = cohorts
      .filter(c => isVisible(c))
      .map((cohort, ci) => {
        const cData = cohortData.get(cohort) ?? [];
        const match = cData.find(d => getPeriod(d) === clampedPeriod);
        return {
          cohort,
          retained: match ? getRetained(match) : 0,
          color: seriesColors[ci % seriesColors.length],
        };
      });

    handleMouseMove(event, clampedPeriod, { period: clampedPeriod, values });
  }, [cohorts, cohortData, xScale, margin.left, handleMouseMove, isVisible, seriesColors, __maxPeriod]);

  const legendItems: LegendItem[] = cohorts.map((cohort, i) => ({
    key: cohort,
    label: cohort,
    color: seriesColors[i % seriesColors.length],
    shape: 'line' as const,
  }));

  let dotIndex = 0;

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
        numTicksX={Math.min(__maxPeriod + 1, 12)}
        numTicksY={5}
        tickFormatX={(v) => `${v}`}
        tickFormatY={(v) => `${v}%`}
        onLabelTooltip={onLabelTooltip}
      >
        {/* Half-life reference line at 50% */}
        <line
          x1={0}
          x2={innerWidth}
          y1={yScale(50)}
          y2={yScale(50)}
          stroke={mergedStyles.halfLifeLine.stroke}
          strokeWidth={mergedStyles.halfLifeLine.strokeWidth}
          strokeDasharray={mergedStyles.halfLifeLine.strokeDasharray}
          pointerEvents="none"
        />

        {/* Cohort lines */}
        {cohorts.map((cohort, ci) => {
          if (!isVisible(cohort)) return null;
          const cData = cohortData.get(cohort) ?? [];
          const color = seriesColors[ci % seriesColors.length];
          const clipId = `retention-clip-${uid}-${ci}`;

          return (
            <g key={`cohort-${uid}-${cohort}`}>
              <defs>
                <clipPath id={clipId}>
                  {animate ? (
                    <motion.rect
                      x={0} y={0}
                      height={innerHeight + margin.top}
                      variants={clipVariants}
                      initial="hidden"
                      animate={inView ? 'visible' : 'hidden'}
                      transition={clipTransitionFn(ci)}
                      style={{ width: innerWidth + margin.right }}
                    />
                  ) : (
                    <rect x={0} y={0} width={innerWidth + margin.right} height={innerHeight + margin.top} />
                  )}
                </clipPath>
              </defs>
              <g clipPath={`url(#${clipId})`}>
                <LinePath
                  data={cData}
                  x={(d) => xScale(getPeriod(d)) ?? 0}
                  y={(d) => yScale(getRetained(d)) ?? 0}
                  curve={curveMonotoneX}
                  stroke={color}
                  strokeWidth={mergedStyles.line.strokeWidth}
                />
                {cData.map((d) => {
                  const currentIdx = dotIndex++;
                  return (
                    <AnimatedElement
                      key={`dot-${uid}-${cohort}-${getPeriod(d)}`}
                      animate={animate}
                      element="circle"
                      cx={xScale(getPeriod(d)) ?? 0}
                      cy={yScale(getRetained(d)) ?? 0}
                      r={mergedStyles.dot.r}
                      fill={color}
                      stroke={mergedStyles.dot.stroke}
                      strokeWidth={mergedStyles.dot.strokeWidth}
                      variants={dotVariants}
                      custom={currentIdx}
                    />
                  );
                })}
              </g>
            </g>
          );
        })}

        {/* Tooltip crosshair */}
        {tooltipProps.tooltipOpen && tooltipProps.tooltipData && (
          <line
            x1={xScale(tooltipProps.tooltipData.period)}
            x2={xScale(tooltipProps.tooltipData.period)}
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
            resolveX: (v) => xScale(Number(v)) ?? null,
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
        {(td) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Period {td.period}</div>
            {td.values.map(v => (
              <div key={v.cohort} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 2 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ display: 'inline-block', width: 8, height: 2, backgroundColor: v.color }} />
                  {v.cohort}
                </span>
                <strong>{v.retained}%</strong>
              </div>
            ))}
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
