import React, { useCallback } from 'react';
import { LinePath } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scaleBand, scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { motion } from 'framer-motion';
import { getSprint, getCompleted, getCommitted, resolveData } from './VelocityChart.data';
import type { VelocityDatum } from './VelocityChart.data';
import { createVelocityStyles } from './VelocityChart.styles';
import { createVelocityMotion, barVariants as __barVariants_default, lineClipVariants as __lineClipVariants_default, lineClipTransition as __lineClipTransition_default } from './VelocityChart.motion';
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

type SeriesKey = 'completed' | 'committed' | 'average';
const seriesKeys: SeriesKey[] = ['completed', 'committed', 'average'];

interface TooltipData {
  datum: VelocityDatum;
  avg: number | null;
}

export function VelocityChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createVelocityStyles,
    createMotion: createVelocityMotion,
    styleOverrides,
    motionOverrides,
  });
  const inView = useChartInView();
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const lineClipVariants = (motionResult?.lineClipVariants ?? __lineClipVariants_default) as typeof __lineClipVariants_default;
  const lineClipTransition = (motionResult?.lineClipTransition ?? __lineClipTransition_default) as typeof __lineClipTransition_default;

  const { data, yMax: __yMax, rollingAvg } = React.useMemo(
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

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData, string>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const lineClipId = `velocity-line-clip-${uid}`;
  const sprints = data.map(getSprint);
  const xScale = scaleBand({ domain: sprints, range: [0, innerWidth], padding: mergedStyles.barGap });
  const yDomain = padDomainFromZero(__yMax, 0.15);
  const yScale = scaleLinear({ domain: yDomain, range: [innerHeight, 0], nice: true });

  const bandwidth = xScale.bandwidth();
  const barWidth = (bandwidth - bandwidth * mergedStyles.innerPadding) / 2;

  const legendItems: LegendItem[] = [
    { key: 'completed', label: mergedStyles.series.completed.label, color: mergedStyles.series.completed.color },
    { key: 'committed', label: mergedStyles.series.committed.label, color: mergedStyles.series.committed.color },
    { key: 'average', label: mergedStyles.series.average.label, color: mergedStyles.series.average.color, shape: 'dashed-line' as const },
  ];

  let barIndex = 0;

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
        {/* Bars */}
        {data.map((datum, i) => {
          const sprintX = xScale(getSprint(datum)) ?? 0;
          const committedBarHeight = innerHeight - (yScale(getCommitted(datum)) ?? 0);
          const completedBarHeight = innerHeight - (yScale(getCompleted(datum)) ?? 0);
          const committedIdx = barIndex++;
          const completedIdx = barIndex++;

          return (
            <Group key={`sprint-${uid}-${getSprint(datum)}`} left={sprintX}>
              {/* Committed bar (behind, lighter) */}
              {isVisible('committed') && (
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={0}
                  y={innerHeight - committedBarHeight}
                  width={barWidth}
                  height={committedBarHeight}
                  rx={mergedStyles.barRadius}
                  fill={mergedStyles.committedBar.fill}
                  fillOpacity={mergedStyles.committedBar.fillOpacity}
                  variants={barVariants}
                  custom={committedIdx}
                  style={{ transformOrigin: `0px ${innerHeight}px`, cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, `${getSprint(datum)}::committed`, { datum, avg: rollingAvg[i] })
                  }
                  onMouseLeave={handleMouseLeave}
                />
              )}
              {/* Completed bar (front, darker) */}
              {isVisible('completed') && (
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={barWidth + bandwidth * mergedStyles.innerPadding}
                  y={innerHeight - completedBarHeight}
                  width={barWidth}
                  height={completedBarHeight}
                  rx={mergedStyles.barRadius}
                  fill={mergedStyles.completedBar.fill}
                  variants={barVariants}
                  custom={completedIdx}
                  style={{ transformOrigin: `0px ${innerHeight}px`, cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, `${getSprint(datum)}::completed`, { datum, avg: rollingAvg[i] })
                  }
                  onMouseLeave={handleMouseLeave}
                />
              )}
            </Group>
          );
        })}

        {/* Rolling average line */}
        {isVisible('average') && (() => {
          const avgData = data
            .map((d, i) => ({ sprint: getSprint(d), avg: rollingAvg[i] }))
            .filter((d): d is { sprint: string; avg: number } => d.avg != null);

          return (
            <>
              <defs>
                <clipPath id={lineClipId}>
                  {animate ? (
                    <motion.rect
                      x={0} y={0}
                      height={innerHeight + margin.top}
                      variants={lineClipVariants}
                      initial="hidden"
                      animate={inView ? 'visible' : 'hidden'}
                      transition={lineClipTransition}
                      style={{ width: innerWidth + margin.right }}
                    />
                  ) : (
                    <rect x={0} y={0} width={innerWidth + margin.right} height={innerHeight + margin.top} />
                  )}
                </clipPath>
              </defs>
              <g clipPath={`url(#${lineClipId})`}>
                <LinePath
                  data={avgData}
                  x={(d) => (xScale(d.sprint) ?? 0) + bandwidth / 2}
                  y={(d) => yScale(d.avg) ?? 0}
                  curve={curveMonotoneX}
                  stroke={mergedStyles.averageLine.stroke}
                  strokeWidth={mergedStyles.averageLine.strokeWidth}
                  strokeDasharray={mergedStyles.averageLine.strokeDasharray}
                />
              </g>
            </>
          );
        })()}

        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'cartesian',
            innerWidth,
            innerHeight,
            resolveX: (v) => {
              if (typeof v === 'string') {
                const bandX = xScale(v);
                return bandX != null ? bandX + bandwidth / 2 : null;
              }
              return null;
            },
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
      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />

      <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
        {(td) => {
          const d = td.datum;
          const delta = getCompleted(d) - getCommitted(d);
          return (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{getSprint(d)}</div>
              {isVisible('completed') && (
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ display: 'inline-block', width: 8, height: 8, backgroundColor: mergedStyles.series.completed.color }} />
                    Completed
                  </span>
                  <strong>{getCompleted(d)}</strong>
                </div>
              )}
              {isVisible('committed') && (
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ display: 'inline-block', width: 8, height: 8, backgroundColor: mergedStyles.series.committed.color, opacity: 0.4 }} />
                    Committed
                  </span>
                  <strong>{getCommitted(d)}</strong>
                </div>
              )}
              {isVisible('average') && td.avg != null && (
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ display: 'inline-block', width: 8, height: 2, backgroundColor: mergedStyles.series.average.color }} />
                    3-Sprint Avg
                  </span>
                  <strong>{Math.round(td.avg)}</strong>
                </div>
              )}
              <div style={{ marginTop: 4, fontSize: 11, color: delta >= 0 ? tokens.colors.positive : tokens.colors.negative }}>
                {delta >= 0 ? `${delta} pts over commitment` : `${Math.abs(delta)} pts under commitment`}
              </div>
            </>
          );
        }}
      </ChartTooltip>
    </div>
  );
}
