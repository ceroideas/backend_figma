import React from 'react';
import { LinePath } from '@visx/shape';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { InteractiveLegend } from '@core/components';
import { resolveData } from './CyclePlot.data';
import type { CycleDatum } from './CyclePlot.data';
import { createCycleStyles } from './CyclePlot.styles';
import { createCyclePlotMotion, barVariants as __barVariants_default, yearLineClipTransitions as __yearLineClipTransitions_default, legendVariants as __legendVariants_default } from './CyclePlot.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useChartInView } from '@core/motion';
import { motion } from 'framer-motion';

export function CyclePlot({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createCycleStyles,
    createMotion: createCyclePlotMotion,
    styleOverrides,
    motionOverrides,
  });
  const inView = useChartInView();
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const yearLineClipTransitions = (motionResult?.yearLineClipTransitions ?? __yearLineClipTransitions_default) as typeof __yearLineClipTransitions_default;
  const legendVariants = (motionResult?.legendVariants ?? __legendVariants_default) as typeof __legendVariants_default;

  const { cycleData: __data, allMonths, allYears, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const yearStrings = React.useMemo(() => allYears.map(String), [allYears]);
  const { isVisible, toggleSeries, visibleKeys } = useSeriesToggle(yearStrings);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });

  const { margin, axis, grid } = mergedStyles;
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ month: string; year: number; value: number }, string>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand({
    domain: allMonths,
    range: [0, innerWidth],
    padding: 0.15,
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const bandwidth = xScale.bandwidth();

  // Month averages for background bars (computed from visible years only)
  const visibleData = __data.filter((d) => isVisible(String(d.year)));
  const monthAverages = allMonths.map((m) => {
    const monthRows = visibleData.filter((d) => d.month === m);
    const avg = monthRows.length > 0
      ? monthRows.reduce((sum, d) => sum + d.value, 0) / monthRows.length
      : 0;
    return { month: m, avg };
  });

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
          onLabelTooltip={onLabelTooltip}
        >
          <defs>
            {allYears.map((year, yi) => (
              <clipPath key={`clip-${uid}-${year}`} id={`cycle-clip-${uid}-${yi}`}>
                {animate ? (
                  <motion.rect
                    x={0}
                    y={0}
                    height={innerHeight + margin.top}
                    initial={{ width: 0 }}
                    animate={inView ? { width: innerWidth + margin.right } : { width: 0 }}
                    transition={yearLineClipTransitions[yi]}
                  />
                ) : (
                  <rect x={0} y={0} width={innerWidth + margin.right} height={innerHeight + margin.top} />
                )}
              </clipPath>
            ))}
          </defs>

            {/* Monthly average bars behind lines */}
            {monthAverages.map((d, i) => {
              const x = xScale(d.month) ?? 0;
              const barHeight = innerHeight - (yScale(d.avg) ?? 0);
              const barY = yScale(d.avg) ?? 0;

              return (
                <AnimatedElement
                  key={`avg-${uid}-${i}`}
                  animate={animate}
                  element="rect"
                  x={x}
                  y={barY}
                  width={bandwidth}
                  height={barHeight}
                  fill={mergedStyles.averageBarFill}
                  opacity={mergedStyles.averageBarOpacity}
                  variants={barVariants}
                  custom={i}
                  style={{ transformOrigin: `${x + bandwidth / 2}px ${innerHeight}px` }}
                />
              );
            })}

            {/* Year lines overlaid */}
            {allYears.map((year, yi) => {
              if (!isVisible(String(year))) return null;
              const yearData = __data.filter((d: CycleDatum) => d.year === year);
              const color = mergedStyles.yearColors[yi % mergedStyles.yearColors.length];

              return (
                <g key={`year-${uid}-${year}`} clipPath={`url(#cycle-clip-${uid}-${yi})`}>
                  <LinePath
                    data={yearData}
                    x={(d) => (xScale(d.month) ?? 0) + bandwidth / 2}
                    y={(d) => yScale(d.value) ?? 0}
                    stroke={color}
                    strokeWidth={mergedStyles.yearLineWidth}
                  />
                  {yearData.map((d, di) => (
                    <circle
                      key={`pt-${uid}-${year}-${di}`}
                      cx={(xScale(d.month) ?? 0) + bandwidth / 2}
                      cy={yScale(d.value) ?? 0}
                      r={3}
                      fill={color}
                      style={{ cursor: 'pointer' }}
                      onMouseMove={(e) =>
                        handleMouseMove(e, `${year}-${d.month}`, { month: d.month, year: d.year, value: d.value })
                      }
                      onMouseLeave={handleMouseLeave}
                    />
                  ))}
                </g>
              );
            })}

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

        </CartesianFrame>
        <AxisLabelTooltip tooltip={axisTooltip} />
        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.month} {data.year}</div>
              <div>Value: {data.value}</div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={yearStrings.map((yr, yi) => ({
          key: yr,
          label: yr,
          color: mergedStyles.yearColors[yi % mergedStyles.yearColors.length],
        }))}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="line"
        position="right"
      />
    </div>
  );
}
