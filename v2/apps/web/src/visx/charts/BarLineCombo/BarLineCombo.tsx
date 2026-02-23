import React from 'react';
import { LinePath } from '@visx/shape';
import { scaleBand, scaleLinear } from '@visx/scale';
import { curveMonotoneX } from '@visx/curve';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { InteractiveLegend } from '@core/components';
import { getMonth, getRevenue, getGrowthRate, resolveData } from './BarLineCombo.data';
import { createComboStyles } from './BarLineCombo.styles';
import { createBarLineComboMotion, barVariants as __barVariants_default, lineVariants as __lineVariants_default, lineTransition as __lineTransition_default, dotVariants as __dotVariants_default } from './BarLineCombo.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface TooltipDatum {
  month: string;
  revenue: number;
  growthRate: number;
}

const SERIES_KEYS = ['Revenue', 'YoY Growth'] as const;

function formatRevenue(value: number): string {
  if (value >= 1000) return `$${Math.round(value / 1000)}K`;
  return `$${value}`;
}

function formatGrowth(value: number): string {
  return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
}

export function BarLineCombo({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createComboStyles,
    createMotion: createBarLineComboMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const lineVariants = (motionResult?.lineVariants ?? __lineVariants_default) as typeof __lineVariants_default;
  const lineTransition = (motionResult?.lineTransition ?? __lineTransition_default) as typeof __lineTransition_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const { comboData: __data, xDomain, revenueDomain, growthDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, bar, line, dot, leftAxis, rightAxis } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipDatum>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();
  const { hiddenSeries, toggleSeries, isVisible } = useSeriesToggle([...SERIES_KEYS]);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'top' });

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const showBars = isVisible('Revenue');
  const showLine = isVisible('YoY Growth');

  const xScale = scaleBand({
    domain: xDomain,
    range: [0, innerWidth],
    padding: 0.3,
  });

  const revenueScale = scaleLinear({
    domain: revenueDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const growthScale = scaleLinear({
    domain: growthDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const barWidth = xScale.bandwidth();

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <InteractiveLegend
        items={[
          { key: 'Revenue', label: 'Revenue', color: bar.fill, shape: 'square' },
          { key: 'YoY Growth', label: 'YoY Growth', color: line.stroke, shape: 'circle' },
        ]}
        isVisible={isVisible}
        onToggle={toggleSeries}
        position="top"
      />
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }} onTouchStart={markTouch}>
        <CartesianFrame
          width={chartWidth}
          height={chartHeight}
          margin={margin}
          xScale={xScale}
          yScale={revenueScale}
          axis={axis}
          grid={grid}
          useSmartAxis
          onLabelTooltip={onLabelTooltip}
          tickFormatY={((v: unknown) => `$${Math.round((v as number) / 1000)}K`) as (v: unknown) => string}
          showRightAxis
          yScaleRight={growthScale}
          tickFormatYRight={((v: unknown) => `${(v as number).toFixed(0)}%`) as (v: unknown) => string}
        >
            {/* Bars for revenue */}
            {showBars && __data.map((d, i) => {
              const x = xScale(getMonth(d)) ?? 0;
              const barHeight = innerHeight - (revenueScale(getRevenue(d)) ?? 0);
              const y = innerHeight - barHeight;
              const isHovered = hoveredIndex === i;

              return (
                <g key={`bar-${uid}-${i}`}>
                  <AnimatedElement
                    animate={animate}
                    element="rect"
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    rx={bar.borderRadius}
                    fill={bar.fill}
                    opacity={isHovered ? 1 : bar.opacity}
                    variants={barVariants}
                    custom={i}
                    onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                      handleMouseMove(e, i, {
                        month: getMonth(d),
                        revenue: getRevenue(d),
                        growthRate: getGrowthRate(d),
                      })
                    }
                    onMouseLeave={handleMouseLeave}
                    style={{ cursor: 'pointer' }}
                  />
                </g>
              );
            })}

            {/* Growth rate line overlay */}
            {showLine && (
              animate ? (
                <LinePath
                  data={__data}
                  x={(d) => (xScale(getMonth(d)) ?? 0) + barWidth / 2}
                  y={(d) => growthScale(getGrowthRate(d)) ?? 0}
                  curve={curveMonotoneX}
                >
                  {({ path }) => {
                    const d = path(__data) || '';
                    return (
                      <AnimatedElement
                        animate={animate}
                        element="path"
                        d={d}
                        fill="none"
                        stroke={line.stroke}
                        strokeWidth={line.strokeWidth}
                        variants={lineVariants}
                        transition={lineTransition}
                      />
                    );
                  }}
                </LinePath>
              ) : (
                <LinePath
                  data={__data}
                  x={(d) => (xScale(getMonth(d)) ?? 0) + barWidth / 2}
                  y={(d) => growthScale(getGrowthRate(d)) ?? 0}
                  curve={curveMonotoneX}
                  stroke={line.stroke}
                  strokeWidth={line.strokeWidth}
                  fill="none"
                />
              )
            )}

            {/* Dots at each data point on the line */}
            {showLine && __data.map((d, i) => {
              const cx = (xScale(getMonth(d)) ?? 0) + barWidth / 2;
              const cy = growthScale(getGrowthRate(d)) ?? 0;
              return (
                <AnimatedElement
                  key={`dot-${uid}-${i}`}
                  animate={animate}
                  element="circle"
                  cx={cx}
                  cy={cy}
                  r={dot.radius}
                  fill={dot.fill}
                  stroke={dot.stroke}
                  strokeWidth={dot.strokeWidth}
                  variants={dotVariants}
                  custom={i}
                />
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
                    return bandX != null ? bandX + barWidth / 2 : null;
                  }
                  return null;
                },
                resolveY: (v) => revenueScale(v) ?? null,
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
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.month}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      display: 'inline-block',
                      width: 8,
                      height: 8,
                      backgroundColor: bar.fill,
                      opacity: bar.opacity,
                    }}
                  />
                  Revenue
                </span>
                <strong style={{ color: bar.fill }}>
                  {formatRevenue(data.revenue)}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      display: 'inline-block',
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: line.stroke,
                    }}
                  />
                  YoY Growth
                </span>
                <strong style={{ color: line.stroke }}>
                  {formatGrowth(data.growthRate)}
                </strong>
              </div>
            </>
          )}
        </ChartTooltip>
      </div>
    </div>
  );
}
