import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { LinePath } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { motion } from 'framer-motion';
import { useChartInView } from '@core/motion';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip, CartesianFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { InteractiveLegend } from '@core/components';
import { stackKeys, stackLabels, type StackKey, resolveData } from './CapitalStructureChart.data';
import type { CapitalStructureDatum } from './CapitalStructureChart.data';
import { createCapitalStructureStyles } from './CapitalStructureChart.styles';
import { createCapitalStructureChartMotion, stackBarVariants as __stackBarVariants_default, lineVariants as __lineVariants_default, dotVariants as __dotVariants_default } from './CapitalStructureChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

function formatValue(value: number): string {
  if (value >= 1000) return `$${(value / 1000).toFixed(1)}B`;
  return `$${value}M`;
}

const ALL_LEGEND_KEYS = [...stackKeys, 'deRatio'] as const;
type LegendKey = typeof ALL_LEGEND_KEYS[number];

export function CapitalStructureChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createCapitalStructureStyles,
    createMotion: createCapitalStructureChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const inView = useChartInView();
  const stackBarVariants = (motionResult?.stackBarVariants ?? __stackBarVariants_default) as typeof __stackBarVariants_default;
  const lineVariants = (motionResult?.lineVariants ?? __lineVariants_default) as typeof __lineVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;

  const { capitalData: __data, xDomain, yDomain, ratioDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, bar, series, ratioLine, ratioDot, leftAxis, rightAxis } = mergedStyles;
  const seriesColors = series as Record<StackKey, string>;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ label: string; segments: { key: string; value: number; color: string }[]; deRatio: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const legendColorMap: Record<LegendKey, string> = {
    seniorDebt: seriesColors.seniorDebt,
    subDebt: seriesColors.subDebt,
    preferredEquity: seriesColors.preferredEquity,
    commonEquity: seriesColors.commonEquity,
    deRatio: ratioLine.stroke,
  };
  const legendLabelMap: Record<LegendKey, string> = {
    seniorDebt: stackLabels.seniorDebt,
    subDebt: stackLabels.subDebt,
    preferredEquity: stackLabels.preferredEquity,
    commonEquity: stackLabels.commonEquity,
    deRatio: 'D/E Ratio',
  };

  const { hiddenSeries, toggleSeries, isVisible } = useSeriesToggle(ALL_LEGEND_KEYS as unknown as string[]);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'top' });

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand({
    domain: xDomain,
    range: [0, innerWidth],
    padding: 0.3,
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const ratioScale = scaleLinear({
    domain: ratioDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const barWidth = xScale.bandwidth();

  // Compute stacked segments (only visible stack keys)
  const visibleStackKeys = stackKeys.filter(k => isVisible(k));
  const stackedData = __data.map((d) => {
    let cumulative = 0;
    const segments = visibleStackKeys.map((key) => {
      const value = d[key];
      const y0 = cumulative;
      cumulative += value;
      return { key, value, y0, y1: cumulative };
    });
    return { year: d.year, segments, deRatio: d.deRatio };
  });

  const showRatioLine = isVisible('deRatio');

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <InteractiveLegend
        items={ALL_LEGEND_KEYS.map(k => ({
          key: k,
          label: legendLabelMap[k as LegendKey],
          color: legendColorMap[k as LegendKey],
          shape: k === 'deRatio' ? 'line-dot' as const : 'square' as const,
        }))}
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
          yScale={yScale}
          axis={axis}
          grid={grid}
          useSmartAxis
          tickFormatY={((v: unknown) => formatValue(Number(v))) as (v: unknown) => string}
          showRightAxis
          yScaleRight={ratioScale}
          tickFormatYRight={((v: unknown) => `${Number(v).toFixed(1)}x`) as (v: unknown) => string}
          onLabelTooltip={onLabelTooltip}
        >
            {/* Stacked bars */}
            {stackedData.map((yearData, yi) => {
              const x = xScale(yearData.year) ?? 0;
              return yearData.segments.map((seg, si) => {
                const yTop = yScale(seg.y1);
                const yBottom = yScale(seg.y0);
                const segHeight = Math.max(yBottom - yTop, 0);
                const fill = seriesColors[seg.key as StackKey];
                const idx = yi * visibleStackKeys.length + si;

                return (
                  <AnimatedElement
                    key={`bar-${uid}-${yi}-${si}`}
                    animate={animate}
                    element="rect"
                    x={x}
                    y={yTop}
                    width={barWidth}
                    height={segHeight}
                    fill={fill}
                    opacity={bar.opacity}
                    variants={stackBarVariants}
                    custom={idx}
                    onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                      handleMouseMove(e, yi, {
                        label: yearData.year,
                        segments: yearData.segments.map(s => ({
                          key: stackLabels[s.key as StackKey],
                          value: s.value,
                          color: seriesColors[s.key as StackKey],
                        })),
                        deRatio: yearData.deRatio,
                      })
                    }
                    onMouseLeave={handleMouseLeave}
                    style={{ cursor: 'pointer' }}
                  />
                );
              });
            })}

            {/* D/E ratio line overlay */}
            {showRatioLine && (
              animate ? (
                <LinePath
                  data={__data}
                  x={(d) => (xScale(d.year) ?? 0) + barWidth / 2}
                  y={(d) => ratioScale(d.deRatio)}
                  curve={curveMonotoneX}
                >
                  {({ path }) => {
                    const d = path(__data) || '';
                    return (
                      <motion.path
                        d={d}
                        fill="none"
                        stroke={ratioLine.stroke}
                        strokeWidth={ratioLine.strokeWidth}
                        variants={lineVariants}
                        initial="hidden"
                        animate={inView ? 'visible' : 'hidden'}
                      />
                    );
                  }}
                </LinePath>
              ) : (
                <LinePath
                  data={__data}
                  x={(d) => (xScale(d.year) ?? 0) + barWidth / 2}
                  y={(d) => ratioScale(d.deRatio)}
                  curve={curveMonotoneX}
                  stroke={ratioLine.stroke}
                  strokeWidth={ratioLine.strokeWidth}
                  fill="none"
                />
              )
            )}

            {/* Ratio dots */}
            {showRatioLine && __data.map((d, i) => {
              const cx = (xScale(d.year) ?? 0) + barWidth / 2;
              const cy = ratioScale(d.deRatio);
              return (
                <AnimatedElement
                  key={`dot-${uid}-${i}`}
                  animate={animate}
                  element="circle"
                  cx={cx}
                  cy={cy}
                  r={ratioDot.radius}
                  fill={ratioDot.fill}
                  stroke={ratioDot.stroke}
                  strokeWidth={ratioDot.strokeWidth}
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
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
              {data.segments.map(s => (
                <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 1, background: s.color, display: 'inline-block' }} />
                  <span>{s.key}: {formatValue(s.value)}</span>
                </div>
              ))}
              <div style={{ marginTop: 4, borderTop: '1px solid rgba(128,128,128,0.2)', paddingTop: 4 }}>
                D/E Ratio: {data.deRatio.toFixed(2)}x
              </div>
            </>
          )}
        </ChartTooltip>
      </div>
    </div>
  );
}
