import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getCategory, getValue, getJitter, categoryList, medianForCategory, resolveData } from './StripPlot.data';
import { createStripStyles } from './StripPlot.styles';
import type { CategoryKey } from './StripPlot.styles';
import { createStripPlotMotion, dotVariants as __dotVariants_default } from './StripPlot.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface StripTooltipData {
  category: string;
  value: number;
  median: number;
}

function formatValue(v: number): string {
  return `$${v}k`;
}

export function StripPlot({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides,
  motionOverrides,
  externalData,
}: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createStripStyles,
    createMotion: createStripPlotMotion,
    styleOverrides,
    motionOverrides,
  });
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const { stripData: __data, valueDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, categories: catStyles, dot, medianLine } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<StripTooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand({
    domain: categoryList,
    range: [0, innerWidth],
    padding: 0.3,
  });

  const yScale = scaleLinear({
    domain: valueDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const bandwidth = xScale.bandwidth();

  // Pre-compute per-category dot indices for stagger
  const catDotIndex = new Map<string, number>();

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width} height={height} margin={margin}
        xScale={xScale} yScale={yScale}
        axis={axis} grid={grid}
        useSmartAxis
        tickFormatY={formatValue as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
          {/* Median lines per category */}
          {categoryList.map((cat) => {
            const bandX = xScale(cat) ?? 0;
            const median = medianForCategory(cat);
            const my = yScale(median) ?? 0;
            return (
              <line
                key={`median-${uid}-${cat}`}
                x1={bandX}
                y1={my}
                x2={bandX + bandwidth}
                y2={my}
                stroke={medianLine.stroke}
                strokeWidth={medianLine.strokeWidth}
                strokeDasharray={medianLine.strokeDasharray}
              />
            );
          })}

          {/* Dots */}
          {__data.map((d, i) => {
            const cat = getCategory(d);
            const dotIdx = catDotIndex.get(cat) ?? 0;
            catDotIndex.set(cat, dotIdx + 1);
            const catIndex = categoryList.indexOf(cat as CategoryKey);

            const bandX = xScale(cat as CategoryKey) ?? 0;
            const cx = bandX + bandwidth / 2 + getJitter(d) * (bandwidth * 0.35);
            const cy = yScale(getValue(d)) ?? 0;
            const color =
              catStyles[cat as CategoryKey]?.color ??
              catStyles.Q1.color;
            const isHovered = hoveredIndex === i;
            const median = medianForCategory(cat);

            return (
              <AnimatedElement
                key={`dot-${uid}-${i}`}
                animate={animate}
                element="circle"
                cx={cx}
                cy={cy}
                r={dot.radius}
                fill={color}
                fillOpacity={dot.opacity}
                stroke={color}
                strokeOpacity={1}
                strokeWidth={dot.strokeWidth}
                variants={dotVariants}
                custom={{ catIndex, dotIndex: dotIdx }}
                style={{
                  cursor: 'pointer',
                  filter: isHovered
                    ? tokens.shadows.dropShadow
                    : 'none',
                }}
                onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                  handleMouseMove(
                    e,
                    i,
                    { category: cat, value: getValue(d), median },
                  )
                }
                onMouseLeave={handleMouseLeave}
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
                  const bandX = xScale(v as CategoryKey);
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.category}</div>
            <div>Deal size: {formatValue(data.value)}</div>
            <div>
              Median: {formatValue(data.median)} (
              {data.value >= data.median ? '+' : ''}
              {formatValue(data.value - data.median)})
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
