import React from 'react';
import { Bar } from '@visx/shape';
import { scalePoint, scaleLinear } from '@visx/scale';
import { localPoint } from '@visx/event';
import { motion } from 'framer-motion';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { InteractiveLegend } from '@core/components';
import { resolveData, entityLabels as defaultEntityLabels } from './AreaBumpChart.data';
import type { EntityKey } from './AreaBumpChart.data';
import { createAreaBumpStyles } from './AreaBumpChart.styles';
import { createAreaBumpChartMotion, streamTransition as __streamTransition_default } from './AreaBumpChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useChartInView } from '@core/motion';

interface TooltipDatum {
  period: string;
  entity: EntityKey;
  rank: number;
  prevRank: number | null;
}

const rankLabels = ['1st', '2nd', '3rd', '4th', '5th'];

/**
 * Builds an SVG path string for a ribbon (stream) segment between two time steps.
 * The ribbon occupies one full rank-unit height at each time step and smoothly
 * transitions between rank positions using cubic bezier curves.
 */
function buildRibbonSegmentPath(
  x1: number,
  x2: number,
  topY1: number,
  topY2: number,
  bottomY1: number,
  bottomY2: number,
): string {
  const cpOffset = (x2 - x1) * 0.4;
  return [
    `M ${x1},${topY1}`,
    `C ${x1 + cpOffset},${topY1} ${x2 - cpOffset},${topY2} ${x2},${topY2}`,
    `L ${x2},${bottomY2}`,
    `C ${x2 - cpOffset},${bottomY2} ${x1 + cpOffset},${bottomY1} ${x1},${bottomY1}`,
    'Z',
  ].join(' ');
}

export function AreaBumpChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createAreaBumpStyles,
    createMotion: createAreaBumpChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const inView = useChartInView();
  const streamTransition = (motionResult?.streamTransition ?? __streamTransition_default) as typeof __streamTransition_default;
  const __resolved = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { entityKeys: __keys, entityData: __entityData, periods: __periods } = __resolved;
  const entityLabels = __resolved.entityLabels ?? defaultEntityLabels;
  const clipId = `areabump-clip-${uid}`;
  const { margin, axis, grid } = mergedStyles;
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipDatum, string>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();
  const { isVisible, toggleSeries, visibleKeys } = useSeriesToggle<string>(__keys);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scalePoint({ domain: __periods, range: [0, innerWidth], padding: 0 });
  const yScale = scaleLinear({ domain: [0, __keys.length], range: [0, innerHeight] });
  const visibleData = visibleKeys as EntityKey[];
  const numEntities = visibleData.length;
  const slotHeight = numEntities > 0 ? innerHeight / numEntities : innerHeight;

  /** Recompute visible ranks: only visible entities get sequential ranks */
  const visibleRanks = React.useMemo(() => {
    const ranks: Record<string, Record<string, number>> = {};
    for (const period of __periods) {
      const sorted = __keys
        .filter((k) => isVisible(k))
        .map((k) => {
          const d = __entityData[k]?.find((dd) => dd.period === period);
          return { key: k, rank: d?.rank ?? Infinity };
        })
        .sort((a, b) => a.rank - b.rank);
      ranks[period] = {};
      sorted.forEach((s, i) => {
        ranks[period][s.key] = i + 1;
      });
    }
    return ranks;
  }, [__keys, __entityData, __periods, isVisible]);

  const getVisibleRank = (entity: string, period: string): number =>
    visibleRanks[period]?.[entity] ?? 1;

  const rankToY = (rank: number) => (rank - 1) * slotHeight;

  const buildEntityPath = (key: EntityKey): string => {
    const data = __entityData[key];
    if (!data || data.length < 2) return '';
    const segments: string[] = [];
    for (let i = 0; i < data.length - 1; i++) {
      const curr = data[i];
      const next = data[i + 1];
      const x1 = xScale(curr.period) ?? 0;
      const x2 = xScale(next.period) ?? 0;
      const currRank = getVisibleRank(key, curr.period);
      const nextRank = getVisibleRank(key, next.period);
      const topY1 = rankToY(currRank);
      const topY2 = rankToY(nextRank);
      segments.push(buildRibbonSegmentPath(x1, x2, topY1, topY2, topY1 + slotHeight, topY2 + slotHeight));
    }
    return segments.join(' ');
  };

  const buildEntityCaps = (key: EntityKey): string => {
    const data = __entityData[key];
    if (!data || data.length === 0) return '';
    const step = xScale.step();
    const capWidth = step * 0.08;
    return data.map((d, i) => {
      const x = xScale(d.period) ?? 0;
      const vRank = getVisibleRank(key, d.period);
      const y = rankToY(vRank);
      const isFirst = i === 0;
      const isLast = i === data.length - 1;
      const cx = isFirst ? x - capWidth : isLast ? x : x - capWidth / 2;
      const w = capWidth;
      return `M ${cx},${y} L ${cx + w},${y} L ${cx + w},${y + slotHeight} L ${cx},${y + slotHeight} Z`;
    }).join(' ');
  };

  const handleTooltip = (event: React.TouchEvent<SVGRectElement> | React.MouseEvent<SVGRectElement>) => {
    const coords = localPoint(event);
    if (!coords) return;
    const chartX = coords.x - margin.left;
    const chartY = coords.y - margin.top;

    const xValues = __periods.map((p) => xScale(p) ?? 0);
    let nearestPeriodIndex = 0;
    let minDistance = Infinity;
    xValues.forEach((xVal, i) => {
      const distance = Math.abs(chartX - xVal);
      if (distance < minDistance) {
        minDistance = distance;
        nearestPeriodIndex = i;
      }
    });

    const period = __periods[nearestPeriodIndex];

    let nearestEntity: EntityKey | null = null;
    let minYDistance = Infinity;
    for (const key of visibleData) {
      const vRank = getVisibleRank(key, period);
      const top = rankToY(vRank);
      const bottom = top + slotHeight;
      if (chartY >= top && chartY <= bottom) {
        nearestEntity = key;
        minYDistance = 0;
        break;
      }
      const dist = Math.min(Math.abs(chartY - top), Math.abs(chartY - bottom));
      if (dist < minYDistance) {
        minYDistance = dist;
        nearestEntity = key;
      }
    }

    if (nearestEntity) {
      const datum = __entityData[nearestEntity]?.find((d) => d.period === period);
      if (datum) {
        const prevDatum = nearestPeriodIndex > 0
          ? __entityData[nearestEntity]?.find((d) => d.period === __periods[nearestPeriodIndex - 1])
          : null;

        handleMouseMove(event, nearestEntity, {
          period: datum.period,
          entity: nearestEntity,
          rank: datum.rank,
          prevRank: prevDatum ? prevDatum.rank : null,
        });
      }
    }
  };

  const getRankChange = (current: number, previous: number | null): string => {
    if (previous === null) return '';
    const diff = previous - current;
    if (diff > 0) return ` (+${diff})`;
    if (diff < 0) return ` (${diff})`;
    return ' (-)';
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
          numTicksY={0}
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
                  animate={inView ? { width: innerWidth + margin.left + margin.right } : { width: 0 }}
                  transition={streamTransition}
                />
              ) : (
                <rect x={0} y={0} width={innerWidth + margin.left + margin.right} height={innerHeight + margin.top + margin.bottom} />
              )}
            </clipPath>
          </defs>

            {/* Streams / ribbons */}
            <g clipPath={`url(#${clipId})`}>
              {visibleData.map((key) => {
                const color = mergedStyles.series[key]?.color ?? tokens.colors.series.blue;
                const ribbonPath = buildEntityPath(key);
                const capsPath = buildEntityCaps(key);

                return (
                  <g key={`stream-${key}`}>
                    <path
                      d={ribbonPath}
                      fill={color}
                      fillOpacity={mergedStyles.stream.fillOpacity}
                      stroke={color}
                      strokeOpacity={mergedStyles.stream.strokeOpacity}
                      strokeWidth={mergedStyles.stream.strokeWidth}
                    />
                    <path
                      d={capsPath}
                      fill={color}
                      fillOpacity={mergedStyles.stream.fillOpacity}
                      stroke={color}
                      strokeOpacity={mergedStyles.stream.strokeOpacity}
                      strokeWidth={mergedStyles.stream.strokeWidth}
                    />
                  </g>
                );
              })}
            </g>

            {/* Left labels */}
            {visibleData.map((key) => {
              const firstDatum = __entityData[key]?.[0];
              if (!firstDatum) return null;
              const vRank = getVisibleRank(key, firstDatum.period);
              const y = rankToY(vRank) + slotHeight / 2;
              return (
                <text
                  key={`label-left-${key}`}
                  x={-mergedStyles.label.offset}
                  y={y}
                  dy="0.35em"
                  textAnchor="end"
                  fontSize={mergedStyles.label.fontSize}
                  fontFamily={mergedStyles.label.fontFamily}
                  fontWeight={mergedStyles.label.fontWeight}
                  fill={mergedStyles.series[key]?.color ?? tokens.colors.textPrimary}
                >
                  {mergedStyles.series[key]?.label ?? entityLabels[key] ?? key}
                </text>
              );
            })}

            {/* Right labels */}
            {visibleData.map((key) => {
              const lastArr = __entityData[key];
              if (!lastArr || lastArr.length === 0) return null;
              const lastDatum = lastArr[lastArr.length - 1];
              const vRank = getVisibleRank(key, lastDatum.period);
              const y = rankToY(vRank) + slotHeight / 2;
              return (
                <text
                  key={`label-right-${key}`}
                  x={innerWidth + mergedStyles.label.offset}
                  y={y}
                  dy="0.35em"
                  textAnchor="start"
                  fontSize={mergedStyles.label.fontSize}
                  fontFamily={mergedStyles.label.fontFamily}
                  fontWeight={mergedStyles.label.fontWeight}
                  fill={mergedStyles.series[key]?.color ?? tokens.colors.textPrimary}
                >
                  {mergedStyles.series[key]?.label ?? entityLabels[key] ?? key}
                </text>
              );
            })}

            {/* Tooltip highlight overlay */}
            {hoveredKey && (() => {
              const key = hoveredKey as EntityKey;
              const period = tooltipProps.tooltipData?.period;
              if (!period) return null;
              const datum = __entityData[key]?.find((d) => d.period === period);
              if (!datum) return null;
              const x = xScale(datum.period) ?? 0;
              const vRank = getVisibleRank(key, datum.period);
              const y = rankToY(vRank);
              const step = xScale.step();
              const highlightWidth = step * 0.3;
              const color = mergedStyles.series[key]?.color ?? tokens.colors.series.blue;
              return (
                <rect
                  x={x - highlightWidth / 2}
                  y={y}
                  width={highlightWidth}
                  height={slotHeight}
                  fill={color}
                  fillOpacity={0.3}
                  stroke={color}
                  strokeWidth={1.5}
                  rx={2}
                  pointerEvents="none"
                />
              );
            })()}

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
                resolveY: (v) => {
                  if (typeof v === 'number') return rankToY(v);
                  return null;
                },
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
                {data.period}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      display: 'inline-block',
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: mergedStyles.series[data.entity]?.color ?? tokens.colors.series.blue,
                    }}
                  />
                  {mergedStyles.series[data.entity]?.label ?? entityLabels[data.entity] ?? data.entity}
                </span>
                <strong style={{ color: mergedStyles.series[data.entity]?.color ?? tokens.colors.series.blue }}>
                  {rankLabels[data.rank - 1]}
                  {getRankChange(data.rank, data.prevRank)}
                </strong>
              </div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={__keys.map((k) => ({
          key: k,
          label: entityLabels[k] ?? k,
          color: mergedStyles.series[k]?.color ?? tokens.colors.series.blue,
        }))}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="square"
        position="right"
      />
    </div>
  );
}
