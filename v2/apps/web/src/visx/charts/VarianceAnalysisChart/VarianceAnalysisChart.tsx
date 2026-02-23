import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { resolveData } from './VarianceAnalysisChart.data';
import type { VarianceDatum } from './VarianceAnalysisChart.data';
import { createVarianceAnalysisStyles } from './VarianceAnalysisChart.styles';
import { createVarianceAnalysisChartMotion, barVariants as __barVariants_default, labelVariants as __labelVariants_default, legendVariants as __legendVariants_default } from './VarianceAnalysisChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function VarianceAnalysisChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createVarianceAnalysisStyles,
    createMotion: createVarianceAnalysisChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;
  const legendVariants = (motionResult?.legendVariants ?? __legendVariants_default) as typeof __legendVariants_default;

  const { varianceData: __data, categories, maxValue } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ category: string; budget: number; actual: number; variancePct: number; favorable: boolean }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const { margin, axis, grid, bar, varianceLabel, categoryLabel, legendLabel } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const categoryScale = scaleBand({
    domain: categories,
    range: [0, innerHeight],
    padding: 0.3,
  });

  const xScale = scaleLinear({
    domain: [0, maxValue * 1.1],
    range: [0, innerWidth],
    nice: true,
  });

  const pairHeight = categoryScale.bandwidth();
  const singleBarHeight = Math.min(bar.height, (pairHeight - bar.gap) / 2);

  const legendItems = [
    { label: 'Budget', color: bar.budget },
    { label: 'Actual', color: bar.actual },
  ];

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width}
        height={height}
        margin={margin}
        xScale={xScale}
        yScale={categoryScale}
        axis={axis}
        grid={grid}
        useSmartAxis
        showGridColumns
        numTicksX={5}
        tickFormatX={((v: unknown) => `$${Number(v) / 1000 >= 1 ? `${(Number(v) / 1000).toFixed(1)}M` : `${Number(v)}K`}`) as (v: unknown) => string}
        tickFormatY={() => ''}
        onLabelTooltip={onLabelTooltip}
        baseline={false}
      >
        {/* Legend */}
        <AnimatedElement
          animate={animate}
          element="g"
          variants={legendVariants}
        >
          <g transform={`translate(0, -10)`}>
            {legendItems.map((item, i) => (
              <g key={`legend-${uid}-${i}`} transform={`translate(${i * 64}, 0)`}>
                <rect x={0} y={-5} width={10} height={10} fill={item.color} rx={1} />
                <text x={14} y={4} fontSize={legendLabel.fontSize} fontFamily={legendLabel.fontFamily} fill={legendLabel.fill}>
                  {item.label}
                </text>
              </g>
            ))}
          </g>
        </AnimatedElement>

          {__data.map((d, i) => {
            const y = categoryScale(d.category) ?? 0;
            const budgetWidth = xScale(d.budget);
            const actualWidth = xScale(d.actual);
            const budgetY = y;
            const actualY = y + singleBarHeight + bar.gap;
            const varianceColor = d.favorable ? varianceLabel.favorable : varianceLabel.unfavorable;
            const varianceSign = d.variancePct >= 0 ? '+' : '';
            const varianceText = `${varianceSign}${d.variancePct.toFixed(1)}%`;
            const statusText = d.favorable ? 'Favorable' : 'Unfavorable';
            const isHovered = hoveredKey === i;

            return (
              <g key={`variance-${uid}-${i}`}>
                {/* Category label */}
                <text
                  x={-8}
                  y={y + pairHeight / 2}
                  textAnchor="end"
                  dominantBaseline="central"
                  fill={categoryLabel.fill}
                  fontSize={categoryLabel.fontSize}
                  fontFamily={categoryLabel.fontFamily}
                  fontWeight={categoryLabel.fontWeight}
                >
                  {d.category}
                </text>

                {/* Budget bar */}
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={0}
                  y={budgetY}
                  width={budgetWidth}
                  height={singleBarHeight}
                  rx={bar.borderRadius}
                  fill={bar.budget}
                  opacity={0.5}
                  variants={barVariants}
                  custom={i * 2}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, { category: d.category, budget: d.budget, actual: d.actual, variancePct: d.variancePct, favorable: d.favorable })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />

                {/* Actual bar */}
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={0}
                  y={actualY}
                  width={actualWidth}
                  height={singleBarHeight}
                  rx={bar.borderRadius}
                  fill={d.favorable ? bar.favorable : bar.unfavorable}
                  opacity={isHovered ? 1 : bar.opacity}
                  variants={barVariants}
                  custom={i * 2 + 1}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, { category: d.category, budget: d.budget, actual: d.actual, variancePct: d.variancePct, favorable: d.favorable })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />

                {/* Variance label on right */}
                <AnimatedElement
                  animate={animate}
                  element="g"
                  variants={labelVariants}
                  custom={i}
                >
                  <text
                    x={innerWidth + 8}
                    y={y + pairHeight / 2 - 5}
                    dominantBaseline="central"
                    fill={varianceColor}
                    fontSize={varianceLabel.fontSize}
                    fontFamily={varianceLabel.fontFamily}
                    fontWeight={varianceLabel.fontWeight}
                  >
                    {varianceText}
                  </text>
                  <text
                    x={innerWidth + 8}
                    y={y + pairHeight / 2 + 8}
                    dominantBaseline="central"
                    fill={varianceColor}
                    fontSize={9}
                    fontFamily={varianceLabel.fontFamily}
                    opacity={0.8}
                  >
                    {statusText}
                  </text>
                </AnimatedElement>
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
                  const pos = categoryScale(v);
                  return pos != null ? pos + pairHeight / 2 : null;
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
            <div>Budget: ${data.budget.toLocaleString()}K</div>
            <div>Actual: ${data.actual.toLocaleString()}K</div>
            <div style={{ color: data.favorable ? tokens.colors.positive : tokens.colors.negative }}>
              {data.variancePct >= 0 ? '+' : ''}{data.variancePct.toFixed(1)}% ({data.favorable ? 'Favorable' : 'Unfavorable'})
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
