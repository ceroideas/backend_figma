import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { InteractiveLegend } from '@core/components';
import { getCategory, getValue, resolveData } from './DotStripChart.data';
import type { DotStripDatum } from './DotStripChart.data';
import { createDotStripStyles } from './DotStripChart.styles';
import { createDotStripChartMotion, dotVariants as __dotVariants_default, meanVariants as __meanVariants_default } from './DotStripChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

// Simple seeded jitter for consistent layout
function jitter(index: number, seed: number): number {
  const s = ((index * 16807 + seed) % 2147483647) / 2147483647;
  return (s - 0.5) * 0.7;
}

export function DotStripChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createDotStripStyles,
    createMotion: createDotStripChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const meanVariants = (motionResult?.meanVariants ?? __meanVariants_default) as typeof __meanVariants_default;
  const { dotStripData: __data, categoryStats: __stats, categoryDomain: __catDomain, valueDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, dot, mean } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ category: string; value: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  // Multi-series: categories act as series
  const seriesKeys = __catDomain;
  const { hiddenSeries, toggleSeries, isVisible } = useSeriesToggle(seriesKeys);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Filter data by visible series
  const visibleData = __data.filter((d) => isVisible(getCategory(d)));
  const visibleDomain = __catDomain.filter((k) => isVisible(k));

  const yScale = scaleBand({
    domain: visibleDomain,
    range: [0, innerHeight],
    padding: 0.3,
  });

  const xScale = scaleLinear({
    domain: valueDomain,
    range: [0, innerWidth],
    nice: true,
  });

  const bandHeight = yScale.bandwidth();

  // Color lookup
  const colorForCategory = (cat: string) => {
    const idx = __catDomain.indexOf(cat);
    return dot.colors[idx] || dot.colors[0];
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
          showGridColumns
          numTicksX={6}
          onLabelTooltip={onLabelTooltip}
        >
            {/* Individual dots */}
            {visibleData.map((d, i) => {
              const cat = getCategory(d);
              const catIndex = __catDomain.indexOf(cat);
              const yCenter = (yScale(cat) ?? 0) + bandHeight / 2;
              const yOffset = jitter(i, catIndex * 100) * bandHeight * 0.8;
              const cx = xScale(getValue(d)) ?? 0;
              const cy = yCenter + yOffset;
              const fill = colorForCategory(cat);

              return (
                <AnimatedElement
                  key={`dot-${uid}-${i}`}
                  animate={animate}
                  element="circle"
                  cx={cx}
                  cy={cy}
                  r={dot.radius}
                  fill={fill}
                  opacity={0.7}
                  variants={dotVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, i, { category: cat, value: getValue(d) })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
              );
            })}

            {/* Mean diamond markers */}
            {__stats.filter((s) => isVisible(s.category)).map((stat, i) => {
              const yCenter = (yScale(stat.category) ?? 0) + bandHeight / 2;
              const cx = xScale(stat.mean) ?? 0;
              const s = mean.size;
              const diamondPath = `M${cx},${yCenter - s} L${cx + s},${yCenter} L${cx},${yCenter + s} L${cx - s},${yCenter} Z`;

              return (
                <g key={`mean-${uid}-${i}`}>
                  <AnimatedElement
                    animate={animate}
                    element="path"
                    d={diamondPath}
                    fill={mean.fill}
                    stroke={tokens.colors.surface}
                    strokeWidth={mean.strokeWidth}
                    variants={meanVariants}
                    custom={i}
                  />
                  {/* Mean value label */}
                  <text
                    x={cx}
                    y={yCenter - s - 6}
                    textAnchor="middle"
                    fontSize={9}
                    fontFamily="'Inter', sans-serif"
                    fill={mean.fill}
                    fontWeight={600}
                  >
                    {stat.mean}
                  </text>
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
                  if (typeof v === 'number') return xScale(v) ?? null;
                  return null;
                },
                resolveY: (v) => {
                  if (typeof v === 'string') {
                    const bandY = yScale(v);
                    return bandY != null ? bandY + bandHeight / 2 : null;
                  }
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
        </CartesianFrame>
        <AxisLabelTooltip tooltip={axisTooltip} />
        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.category}</div>
              <div>Value: {data.value}</div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={seriesKeys.map((k) => ({ key: k, label: k, color: colorForCategory(k) }))}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="circle"
        position="right"
      />
    </div>
  );
}
