import React from 'react';
import { Point } from '@visx/point';
import { useChartSetup, useChartTooltip, useChartLegend, useSeriesToggle } from '@core/hooks';
import { ChartTooltip, AnimatedElement, InteractiveLegend, RadialFrame, AnnotationLayer } from '@core/components';
import type { LegendItem } from '@core/components';
import { seriesKeys, axes as defaultAxes, resolveData } from './RadarChart.data';
import { createRadarStyles } from './RadarChart.styles';
import { createRadarChartMotion, pathVariants as __pathVariants_default, fillVariants as __fillVariants_default, pulseVariants as __pulseVariants_default } from './RadarChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';

const RINGS = [0.25, 0.5, 0.75, 1];

interface RadarTooltipData {
  axisLabel: string;
  values: { key: string; value: number; color: string }[];
}

function angleForIndex(i: number, numAxes: number): number {
  return (2 * Math.PI * i) / numAxes - Math.PI / 2;
}

function pointOnCircle(centerX: number, centerY: number, radius: number, value: number, index: number, numAxes: number): Point {
  const angle = angleForIndex(index, numAxes);
  return new Point({
    x: centerX + radius * (value / 100) * Math.cos(angle),
    y: centerY + radius * (value / 100) * Math.sin(angle),
  });
}

function polygonPath(centerX: number, centerY: number, radius: number, values: number[], numAxes: number): string {
  return values
    .map((v, i) => {
      const pt = pointOnCircle(centerX, centerY, radius, v, i, numAxes);
      return `${i === 0 ? 'M' : 'L'}${pt.x},${pt.y}`;
    })
    .join(' ') + ' Z';
}

function ringPath(centerX: number, centerY: number, radius: number, fraction: number, numAxes: number): string {
  return Array.from({ length: numAxes }, (_, i) => {
      const angle = angleForIndex(i, numAxes);
      const x = centerX + radius * fraction * Math.cos(angle);
      const y = centerY + radius * fraction * Math.sin(angle);
      return `${i === 0 ? 'M' : 'L'}${x},${y}`;
    })
    .join(' ') + ' Z';
}

export function RadarChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createRadarStyles,
    createMotion: createRadarChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const pathVariants = (motionResult?.pathVariants ?? __pathVariants_default) as typeof __pathVariants_default;
  const fillVariants = (motionResult?.fillVariants ?? __fillVariants_default) as typeof __fillVariants_default;
  const pulseVariants = (motionResult?.pulseVariants ?? __pulseVariants_default) as typeof __pulseVariants_default;
  const { radarData: __data, axes } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { series, fillOpacity, strokeWidth, ring, axisLine, axisLabel } = mergedStyles;

  const { hoveredKey: hoveredAxisIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<RadarTooltipData>();

  const { isVisible, toggleSeries } = useSeriesToggle(seriesKeys);
  const legendItems: LegendItem[] = seriesKeys.map((key) => ({
    key,
    label: `Series ${key}`,
    color: series[key].stroke,
  }));

  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });

  if (chartWidth <= 0 || chartHeight <= 0) return null;

  const seriesData: { key: typeof seriesKeys[number]; values: number[]; style: { stroke: string; fill: string } }[] = seriesKeys
    .filter((k) => isVisible(k))
    .map((key) => ({
      key,
      values: __data.map((d) => d[key]),
      style: series[key],
    }));

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
        <RadialFrame width={chartWidth} height={chartHeight} padding={48}>
          {(ctx) => {
            const { radius, centerX: absCenterX, centerY: absCenterY, innerWidth, innerHeight } = ctx;

            return (
              <>
                {/* Concentric ring polygons */}
                {RINGS.map((fraction) => (
                  <path
                    key={`ring-${uid}-${fraction}`}
                    d={ringPath(0, 0, radius, fraction, axes.length)}
                    fill={ring.fill}
                    stroke={ring.stroke}
                    strokeOpacity={ring.strokeOpacity}
                  />
                ))}

                {/* Axis lines from center to each vertex */}
                {axes.map((_, i) => {
                  const angle = angleForIndex(i, axes.length);
                  const x2 = radius * Math.cos(angle);
                  const y2 = radius * Math.sin(angle);
                  const isHighlighted = hoveredAxisIndex === i;
                  return (
                    <line
                      key={`axis-line-${uid}-${i}`}
                      x1={0}
                      y1={0}
                      x2={x2}
                      y2={y2}
                      stroke={isHighlighted ? tokens.colors.textPrimary : axisLine.stroke}
                      strokeOpacity={isHighlighted ? 0.8 : axisLine.strokeOpacity}
                      strokeWidth={isHighlighted ? 2 : 1}
                    />
                  );
                })}

                {/* Axis labels at outer vertices */}
                {axes.map((label, i) => {
                  const angle = angleForIndex(i, axes.length);
                  const labelRadius = radius + 16;
                  const x = labelRadius * Math.cos(angle);
                  const y = labelRadius * Math.sin(angle);

                  let textAnchor: 'start' | 'middle' | 'end' = 'middle';
                  if (Math.cos(angle) > 0.1) textAnchor = 'start';
                  else if (Math.cos(angle) < -0.1) textAnchor = 'end';

                  let dy = '0.35em';
                  if (Math.sin(angle) < -0.5) dy = '0em';
                  else if (Math.sin(angle) > 0.5) dy = '0.7em';

                  const isHighlighted = hoveredAxisIndex === i;

                  return (
                    <text
                      key={`axis-label-${uid}-${i}`}
                      x={x}
                      y={y}
                      textAnchor={textAnchor}
                      dy={dy}
                      fill={isHighlighted ? tokens.colors.textPrimary : axisLabel.fill}
                      fontSize={axisLabel.fontSize}
                      fontFamily={axisLabel.fontFamily}
                      fontWeight={isHighlighted ? 700 : axisLabel.fontWeight}
                    >
                      {label}
                    </text>
                  );
                })}

                {/* Filled polygons with pulse animation */}
                {seriesData.map((s, seriesIndex) => {
                  const d = polygonPath(0, 0, radius, s.values, axes.length);
                  return (
                    <AnimatedElement
                      key={`fill-${uid}-${s.key}`}
                      animate={animate}
                      element="path"
                      d={d}
                      fill={s.style.fill}
                      fillOpacity={fillOpacity}
                      stroke="none"
                      variants={fillVariants}
                      custom={seriesIndex}
                    />
                  );
                })}

                {/* Stroke polygons with path draw animation */}
                {seriesData.map((s, seriesIndex) => {
                  const d = polygonPath(0, 0, radius, s.values, axes.length);
                  return (
                    <AnimatedElement
                      key={`stroke-${uid}-${s.key}`}
                      animate={animate}
                      element="path"
                      d={d}
                      fill="none"
                      stroke={s.style.stroke}
                      strokeWidth={strokeWidth}
                      strokeLinejoin="round"
                      variants={pathVariants}
                      custom={seriesIndex}
                    />
                  );
                })}

                {/* Data point dots */}
                {seriesData.map((s) =>
                  s.values.map((v, i) => {
                    const pt = pointOnCircle(0, 0, radius, v, i, axes.length);
                    const isHighlighted = hoveredAxisIndex === i;
                    return (
                      <circle
                        key={`dot-${uid}-${s.key}-${i}`}
                        cx={pt.x}
                        cy={pt.y}
                        r={isHighlighted ? 6 : 3}
                        fill={s.style.stroke}
                        stroke={isHighlighted ? tokens.colors.surface : mergedStyles.tooltip.bg}
                        strokeWidth={isHighlighted ? 2.5 : 1.5}
                        style={{ cursor: 'pointer', transition: 'r 0.15s ease, stroke-width 0.15s ease' }}
                        onMouseMove={(e) =>
                          handleMouseMove(e, i, {
                            axisLabel: axes[i],
                            values: seriesData.map((sd) => ({
                              key: sd.key,
                              value: sd.values[i],
                              color: sd.style.stroke,
                            })),
                          })
                        }
                        onMouseLeave={handleMouseLeave}
                      />
                    );
                  }),
                )}

                {/* Annotations */}
                {annotations && annotations.length > 0 && (() => {
                  const resolver: CoordinateResolver = {
                    coordSystem: 'pixel',
                    innerWidth,
                    innerHeight,
                    resolveX: (v) => typeof v === 'number' ? v * innerWidth : null,
                    resolveY: (v) => v * innerHeight,
                    centerX: absCenterX,
                    centerY: absCenterY,
                    radius,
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
              </>
            );
          }}
        </RadialFrame>

        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.axisLabel}</div>
              {data.values.map((v) => (
                <div key={v.key} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: v.color,
                      display: 'inline-block',
                      flexShrink: 0,
                    }}
                  />
                  <span>Series {v.key}: <strong>{v.value}</strong></span>
                </div>
              ))}
            </>
          )}
        </ChartTooltip>
      </div>

      <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} shape="circle" />
    </div>
  );
}
