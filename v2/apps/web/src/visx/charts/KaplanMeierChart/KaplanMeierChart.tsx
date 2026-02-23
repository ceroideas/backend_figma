import React from 'react';
import { scaleLinear } from '@visx/scale';
import type { Variants } from 'framer-motion';
import {
  resolveData,
  buildStepPath,
  getTime,
  getProbability,
  isCensored,
} from './KaplanMeierChart.data';
import type { SurvivalPoint } from './KaplanMeierChart.data';
import { createKaplanMeierStyles } from './KaplanMeierChart.styles';
import { createKaplanMeierChartMotion, lineVariants as __lineVariants_default, censorVariants as __censorVariants_default } from './KaplanMeierChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { InteractiveLegend } from '@core/components';
import { AnnotationLayer } from '@core/components';

export function KaplanMeierChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createKaplanMeierStyles,
    createMotion: createKaplanMeierChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const lineVariants = (motionResult?.lineVariants ?? __lineVariants_default) as Variants;
  const censorVariants = (motionResult?.censorVariants ?? __censorVariants_default) as Variants;

  const { survivalData, groups, timelineDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, groupColors, lineWidth, censorTick, axis } = mergedStyles;

  const { hiddenSeries, toggleSeries, isVisible } = useSeriesToggle(groups);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ group: string; time: number; probability: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear<number>({
    domain: timelineDomain,
    range: [0, innerWidth],
  });

  const yScale = scaleLinear<number>({
    domain: [0, 1],
    range: [innerHeight, 0],
  });

  const xAccessor = (t: number) => xScale(t) ?? 0;
  const yAccessor = (p: number) => yScale(p) ?? 0;

  const visibleGroups = groups.filter(isVisible);

  // Collect all censored points with a running index for stagger
  let censorIndex = 0;

  const groupData = React.useMemo(() => {
    const map: Record<string, SurvivalPoint[]> = {};
    for (const g of groups) {
      map[g] = survivalData.filter((d) => d.group === g);
    }
    return map;
  }, [survivalData, groups]);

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
          grid={mergedStyles.grid}
          useSmartAxis
          numTicksX={8}
          tickFormatY={((v: unknown) => `${((v as number) * 100).toFixed(0)}%`) as (v: unknown) => string}
          xAxisTitle="Time (months)"
          yAxisTitle="Survival Probability"
          onLabelTooltip={onLabelTooltip}
        >
            {/* Step curves for each visible group */}
            {visibleGroups.map((group, groupIdx) => {
              const points = groupData[group] ?? [];
              const pathD = buildStepPath(points, xAccessor, yAccessor);
              const color = groupColors[group] ?? tokens.colors.series.blue;

              return (
                <g key={`group-${uid}-${group}`}>
                  <AnimatedElement
                    animate={animate}
                    element="path"
                    d={pathD}
                    fill="none"
                    stroke={color}
                    strokeWidth={lineWidth}
                    strokeLinecap="round"
                    variants={lineVariants}
                    custom={groupIdx}
                  />

                  {/* Censoring tick marks */}
                  {points.filter(isCensored).map((d) => {
                    const cx = xAccessor(getTime(d));
                    const cy = yAccessor(getProbability(d));
                    const idx = censorIndex++;
                    const halfTick = censorTick.length / 2;

                    return (
                      <AnimatedElement
                        key={`censor-${uid}-${group}-${getTime(d)}`}
                        animate={animate}
                        element="line"
                        x1={cx}
                        y1={cy - halfTick}
                        x2={cx}
                        y2={cy + halfTick}
                        stroke={color}
                        strokeWidth={censorTick.strokeWidth}
                        variants={censorVariants}
                        custom={idx}
                        onMouseMove={(e: React.MouseEvent<SVGLineElement>) =>
                          handleMouseMove(e, idx, { group, time: getTime(d), probability: getProbability(d) })
                        }
                        onMouseLeave={handleMouseLeave}
                        style={{ cursor: 'pointer' }}
                      />
                    );
                  })}

                  {/* Invisible wider hit area for tooltip on step curve */}
                  {points.map((d, i) => {
                    const cx = xAccessor(getTime(d));
                    const cy = yAccessor(getProbability(d));
                    return (
                      <circle
                        key={`hit-${uid}-${group}-${i}`}
                        cx={cx}
                        cy={cy}
                        r={6}
                        fill="transparent"
                        onMouseMove={(e) =>
                          handleMouseMove(e, groupIdx * 1000 + i, { group, time: getTime(d), probability: getProbability(d) })
                        }
                        onMouseLeave={handleMouseLeave}
                        style={{ cursor: 'pointer' }}
                      />
                    );
                  })}
                </g>
              );
            })}

            {/* Annotations */}
            {annotations && annotations.length > 0 && (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'cartesian',
                innerWidth,
                innerHeight,
                resolveX: (v) => xScale(v as number) ?? null,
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
        </CartesianFrame>
        <AxisLabelTooltip tooltip={axisTooltip} />
        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.group}</div>
              <div>Time: {data.time} months</div>
              <div>Survival: {(data.probability * 100).toFixed(1)}%</div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={groups.map((g) => ({
          key: g,
          label: g,
          color: groupColors[g] ?? tokens.colors.series.blue,
        }))}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="line"
        position="right"
      />
    </div>
  );
}
