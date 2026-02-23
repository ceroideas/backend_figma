// Zoom/brush support is NOT applicable to BumpChart.
// The X axis uses scalePoint (ordinal) with discrete month labels, which does not
// support continuous sub-range selection required by useChartZoom / ZoomBrush.
// Brush-based zoom relies on interpolating between numeric or date endpoints to
// clamp the domain; ordinal scales have no meaningful "in-between" values.
// If the X axis is ever converted to a continuous time scale, zoom can be added
// following the same pattern used in AreaChart / LineChart.

import React from 'react';
import { LinePath, Bar, Circle } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scalePoint, scaleLinear } from '@visx/scale';
import { localPoint } from '@visx/event';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { resolveData, getMonth, getRank } from './BumpChart.data';
import type { TeamKey } from './BumpChart.data';
import { createBumpStyles } from './BumpChart.styles';
import { createBumpChartMotion, pathVariants as __pathVariants_default, pathTransition as __pathTransition_default, dotVariants as __dotVariants_default } from './BumpChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useSeriesToggle } from '@core/hooks';
import { InteractiveLegend } from '@core/components';
import type { LegendItem } from '@core/components';

interface TooltipDatum {
  month: string;
  team: TeamKey;
  rank: number;
}

const rankLabels = ['1st', '2nd', '3rd', '4th', '5th', '6th'];

export function BumpChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createBumpStyles,
    createMotion: createBumpChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const pathVariants = (motionResult?.pathVariants ?? __pathVariants_default) as typeof __pathVariants_default;
  const pathTransition = (motionResult?.pathTransition ?? __pathTransition_default) as typeof __pathTransition_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;

  const { teamKeys: __teamKeys, teamData: __teamData, months: __months } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid } = mergedStyles;

  const { hoveredKey, handleMouseLeave, tooltipProps, showTooltip, hideTooltip } =
    useChartTooltip<TooltipDatum, string>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();
  const { isVisible, toggleSeries } = useSeriesToggle(__teamKeys);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });

  const legendItems: LegendItem[] = __teamKeys.map((key) => ({
    key,
    label: mergedStyles.series[key]?.label ?? key,
    color: mergedStyles.series[key]?.color ?? tokens.colors.series.blue,
  }));

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scalePoint({ domain: __months, range: [0, innerWidth], padding: 0.5 });
  const yScale = scaleLinear({ domain: [1, Math.max(6, __teamKeys.length)], range: [0, innerHeight] });

  const handleTooltip = (event: React.TouchEvent<SVGRectElement> | React.MouseEvent<SVGRectElement>) => {
    const coords = localPoint(event);
    if (!coords) return;
    const chartX = coords.x - margin.left;
    const chartY = coords.y - margin.top;

    // Find the nearest month
    const xValues = __months.map((m) => xScale(m) ?? 0);
    let nearestMonthIndex = 0;
    let minDistance = Infinity;
    xValues.forEach((xVal, i) => {
      const distance = Math.abs(chartX - xVal);
      if (distance < minDistance) {
        minDistance = distance;
        nearestMonthIndex = i;
      }
    });

    const month = __months[nearestMonthIndex];

    // Find the nearest visible team at this month
    let nearestTeam: TeamKey | null = null;
    let minYDistance = Infinity;
    for (const team of __teamKeys) {
      if (!isVisible(team)) continue;
      const datum = __teamData[team]?.find((d) => d.month === month);
      if (datum) {
        const yVal = yScale(datum.rank) ?? 0;
        const distance = Math.abs(chartY - yVal);
        if (distance < minYDistance) {
          minYDistance = distance;
          nearestTeam = team;
        }
      }
    }

    if (nearestTeam) {
      const datum = __teamData[nearestTeam]?.find((d) => d.month === month);
      if (datum) {
        showTooltip({
          tooltipData: { month: datum.month, team: nearestTeam, rank: datum.rank },
          tooltipLeft: (xScale(datum.month) ?? 0) + margin.left,
          tooltipTop: (yScale(datum.rank) ?? 0) + margin.top,
        });
      }
    }
  };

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
          numTicksY={Math.max(6, __teamKeys.length)}
          tickFormatY={((v: unknown) => rankLabels[(v as number) - 1] ?? `#${v}`) as (v: unknown) => string}
          onLabelTooltip={onLabelTooltip}
        >
            {/* Lines */}
            {__teamKeys.filter((k): k is TeamKey => isVisible(k)).map((key, teamIndex) => {
              const data = __teamData[key] ?? [];
              const color = mergedStyles.series[key]?.color ?? tokens.colors.series.blue;

              return (
                <g key={`line-${key}`}>
                  {animate ? (
                    <LinePath
                      data={data}
                      x={(d) => xScale(getMonth(d)) ?? 0}
                      y={(d) => yScale(getRank(d)) ?? 0}
                      curve={curveMonotoneX}
                    >
                      {({ path }) => {
                        const d = path(data) || '';
                        return (
                          <AnimatedElement
                            animate={animate}
                            element="path"
                            d={d}
                            fill="none"
                            stroke={color}
                            strokeWidth={mergedStyles.strokeWidth}
                            variants={pathVariants}
                            transition={pathTransition(teamIndex)}
                          />
                        );
                      }}
                    </LinePath>
                  ) : (
                    <LinePath
                      data={data}
                      x={(d) => xScale(getMonth(d)) ?? 0}
                      y={(d) => yScale(getRank(d)) ?? 0}
                      curve={curveMonotoneX}
                      stroke={color}
                      strokeWidth={mergedStyles.strokeWidth}
                      fill="none"
                    />
                  )}
                </g>
              );
            })}

            {/* Dots */}
            {__teamKeys.filter((k): k is TeamKey => isVisible(k)).map((key, teamIndex) => {
              const data = __teamData[key] ?? [];
              const color = mergedStyles.series[key]?.color ?? tokens.colors.series.blue;

              return data.map((d, dotIndex) => {
                const cx = xScale(getMonth(d)) ?? 0;
                const cy = yScale(getRank(d)) ?? 0;
                const customIndex = teamIndex * data.length + dotIndex;

                return (
                  <AnimatedElement
                    key={`dot-${key}-${dotIndex}`}
                    animate={animate}
                    element="circle"
                    cx={cx}
                    cy={cy}
                    r={mergedStyles.dotRadius}
                    fill={color}
                    stroke={mergedStyles.dotStroke}
                    strokeWidth={mergedStyles.dotStrokeWidth}
                    variants={dotVariants}
                    custom={customIndex}
                  />
                );
              });
            })}

            {/* Tooltip highlighted dot */}
            {tooltipProps.tooltipOpen && tooltipProps.tooltipData && (
              <circle
                cx={xScale(tooltipProps.tooltipData.month) ?? 0}
                cy={yScale(tooltipProps.tooltipData.rank) ?? 0}
                r={mergedStyles.dotRadius + 2}
                fill={mergedStyles.series[tooltipProps.tooltipData.team]?.color ?? tokens.colors.series.blue}
                stroke={tokens.colors.surface}
                strokeWidth={2}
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
                  if (typeof v === 'string') return xScale(v) ?? null;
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

            {/* Transparent overlay for mouse events */}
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
            />

        </CartesianFrame>
        <AxisLabelTooltip tooltip={axisTooltip} />
        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                {data.month}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      display: 'inline-block',
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: mergedStyles.series[data.team]?.color ?? tokens.colors.series.blue,
                    }}
                  />
                  {mergedStyles.series[data.team]?.label ?? data.team}
                </span>
                <strong style={{ color: mergedStyles.series[data.team]?.color ?? tokens.colors.series.blue }}>
                  {rankLabels[data.rank - 1] ?? `#${data.rank}`}
                </strong>
              </div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} shape="circle" position="right" />
    </div>
  );
}
