import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, CartesianFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { resolveData } from './SourcesUsesChart.data';
import type { StackedFundingItem } from './SourcesUsesChart.data';
import { createSourcesUsesStyles } from './SourcesUsesChart.styles';
import { createSourcesUsesChartMotion, sourceBarVariants as __sourceBarVariants_default, useBarVariants as __useBarVariants_default } from './SourcesUsesChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

function formatValue(value: number): string {
  if (value >= 1000) return `$${(value / 1000).toFixed(1)}B`;
  return `$${value}M`;
}

export function SourcesUsesChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createSourcesUsesStyles,
    createMotion: createSourcesUsesChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const { stackedSources, stackedUses, yDomain: resolvedYDomain, columns: resolvedColumns, totalSources: resolvedTotalSources } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const sourceBarVariants = (motionResult?.sourceBarVariants ?? __sourceBarVariants_default) as typeof __sourceBarVariants_default;
  const useBarVariants = (motionResult?.useBarVariants ?? __useBarVariants_default) as typeof __useBarVariants_default;
  const { margin, axis, grid, bar, debtColors, equityColors, useColors, label } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ name: string; value: number; category: string }, string>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand({
    domain: [...resolvedColumns],
    range: [0, innerWidth],
    padding: 0.35,
  });

  const yScale = scaleLinear({
    domain: resolvedYDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const barWidth = xScale.bandwidth();

  // Assign colors to sources
  let debtIdx = 0;
  let equityIdx = 0;
  const sourceColors = stackedSources.map((d) => {
    if (d.category === 'debt') return debtColors[debtIdx++ % debtColors.length];
    return equityColors[equityIdx++ % equityColors.length];
  });

  const usesColorMap = stackedUses.map((_, i) => useColors[i % useColors.length]);

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width}
        height={height}
        margin={margin}
        xScale={xScale}
        yScale={yScale}
        axis={axis}
        grid={grid}
        useSmartAxis
        tickFormatY={((v: unknown) => formatValue(Number(v))) as (v: unknown) => string}
      >
        {/* Column headers */}
        <Group left={0} top={-8}>
          {resolvedColumns.map((col) => {
            const x = (xScale(col) ?? 0) + barWidth / 2;
            return (
              <text
                key={col}
                x={x}
                y={-4}
                textAnchor="middle"
                fontSize={label.headerFontSize}
                fontFamily={label.fontFamily}
                fill={label.headerColor}
                fontWeight={600}
              >
                {col}
              </text>
            );
          })}
          {/* Total amount */}
          <text
            x={(xScale('Sources') ?? 0) + barWidth / 2}
            y={-20}
            textAnchor="middle"
            fontSize={label.fontSize}
            fontFamily={label.fontFamily}
            fill={label.valueColor}
          >
            {formatValue(resolvedTotalSources)}
          </text>
          <text
            x={(xScale('Uses') ?? 0) + barWidth / 2}
            y={-20}
            textAnchor="middle"
            fontSize={label.fontSize}
            fontFamily={label.fontFamily}
            fill={label.valueColor}
          >
            {formatValue(resolvedTotalSources)}
          </text>
        </Group>

          {/* Sources column */}
          {(() => {
            const x = xScale('Sources') ?? 0;
            return stackedSources.map((d, i) => {
              const yTop = yScale(d.y1);
              const yBottom = yScale(d.y0);
              const segHeight = Math.max(yBottom - yTop, 0);
              const fill = sourceColors[i];
              const midY = yTop + segHeight / 2;

              return (
                <React.Fragment key={`source-${uid}-${i}`}>
                  <AnimatedElement
                    animate={animate}
                    element="rect"
                    x={x}
                    y={yTop}
                    width={barWidth}
                    height={segHeight}
                    fill={fill}
                    opacity={hoveredKey === `source-${i}` ? 1 : bar.opacity}
                    variants={sourceBarVariants}
                    custom={i}
                    onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                      handleMouseMove(e, `source-${i}`, { name: d.name, value: d.value, category: d.category })
                    }
                    onMouseLeave={handleMouseLeave}
                    style={{ cursor: 'pointer' }}
                  />
                  {/* Segment label */}
                  {segHeight > 18 && (
                    <text
                      x={x + barWidth / 2}
                      y={midY}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={label.fontSize}
                      fontFamily={label.fontFamily}
                      fill={label.color}
                      fontWeight={500}
                      pointerEvents="none"
                    >
                      {d.name} ({formatValue(d.value)})
                    </text>
                  )}
                </React.Fragment>
              );
            });
          })()}

          {/* Uses column */}
          {(() => {
            const x = xScale('Uses') ?? 0;
            return stackedUses.map((d, i) => {
              const yTop = yScale(d.y1);
              const yBottom = yScale(d.y0);
              const segHeight = Math.max(yBottom - yTop, 0);
              const fill = usesColorMap[i];
              const midY = yTop + segHeight / 2;

              return (
                <React.Fragment key={`use-${uid}-${i}`}>
                  <AnimatedElement
                    animate={animate}
                    element="rect"
                    x={x}
                    y={yTop}
                    width={barWidth}
                    height={segHeight}
                    fill={fill}
                    opacity={hoveredKey === `use-${i}` ? 1 : bar.opacity}
                    variants={useBarVariants}
                    custom={i}
                    onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                      handleMouseMove(e, `use-${i}`, { name: d.name, value: d.value, category: d.category })
                    }
                    onMouseLeave={handleMouseLeave}
                    style={{ cursor: 'pointer' }}
                  />
                  {/* Segment label */}
                  {segHeight > 18 && (
                    <text
                      x={x + barWidth / 2}
                      y={midY}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={label.fontSize}
                      fontFamily={label.fontFamily}
                      fill={label.color}
                      fontWeight={500}
                      pointerEvents="none"
                    >
                      {d.name} ({formatValue(d.value)})
                    </text>
                  )}
                </React.Fragment>
              );
            });
          })()}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                if (typeof v === 'string') {
                  const bandX = xScale(v as 'Sources' | 'Uses');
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.name}</div>
            <div>{formatValue(data.value)}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
