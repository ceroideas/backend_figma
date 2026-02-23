import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { createValueFormatter } from '@core/utils';
import { getRegion, seriesKeys, seriesLabels, resolveData } from './GroupedBarChart.data';
import { createGroupedBarStyles } from './GroupedBarChart.styles';
import { createGroupedBarChartMotion, groupedBarVariants as __groupedBarVariants_default } from './GroupedBarChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useSeriesToggle } from '@core/hooks';
import { InteractiveLegend } from '@core/components';
import type { LegendItem } from '@core/components';

interface TooltipData {
  region: string;
  actual: number;
  budget: number;
  forecast: number;
}

export function GroupedBarChart({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createGroupedBarStyles,
    createMotion: createGroupedBarChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const groupedBarVariants = (motionResult?.groupedBarVariants ?? __groupedBarVariants_default) as typeof __groupedBarVariants_default;
  const { groupedBarData: __data, regionDomain, valueDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const yDomainMax = valueDomain[1];
  const formatValue = React.useMemo(
    () => createValueFormatter(yDomainMax, { prefix: '$' }),
    [yDomainMax],
  );
  const { margin, axis, grid, bar } = mergedStyles;
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData, string>();
  const { isVisible, visibleKeys, toggleSeries } = useSeriesToggle(seriesKeys);
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });
  const legendItems: LegendItem[] = seriesKeys.map((key) => ({
    key,
    label: seriesLabels[key],
    color: bar.colors[key],
  }));

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Outer scale for region groups
  const regionScale = scaleBand({
    domain: regionDomain,
    range: [0, innerWidth],
    padding: 0.2,
  });

  // Inner scale for bars within each group
  const seriesScale = scaleBand({
    domain: visibleKeys,
    range: [0, regionScale.bandwidth()],
    padding: bar.innerPadding,
  });

  const valueScale = scaleLinear({
    domain: valueDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const barWidth = seriesScale.bandwidth();

  let barIndex = 0;

  return (
    <div style={{ display: 'flex', flexDirection }} onTouchStart={markTouch}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
        <CartesianFrame
          width={chartWidth} height={chartHeight} margin={margin}
          xScale={regionScale} yScale={valueScale}
          axis={axis} grid={grid}
          useSmartAxis
          tickFormatY={formatValue as (v: unknown) => string}
          onLabelTooltip={onLabelTooltip}
        >
            {__data.map((datum) => {
              const regionX = regionScale(getRegion(datum)) ?? 0;

              return (
                <Group key={`region-${uid}-${getRegion(datum)}`} left={regionX}>
                  {seriesKeys.filter((k) => isVisible(k)).map((seriesKey) => {
                    const seriesX = seriesScale(seriesKey) ?? 0;
                    const value = datum[seriesKey];
                    const barHeight = innerHeight - (valueScale(value) ?? 0);
                    const y = innerHeight - barHeight;
                    const compositeKey = `${getRegion(datum)}::${seriesKey}`;
                    const isHovered = hoveredKey === compositeKey;
                    const fill = bar.colors[seriesKey];
                    const currentBarIndex = barIndex++;

                    return (
                      <g key={`bar-${uid}-${getRegion(datum)}-${seriesKey}`}>
                        <AnimatedElement
                          animate={animate}
                          element="rect"
                          x={seriesX}
                          y={y}
                          width={barWidth}
                          height={barHeight}
                          rx={bar.borderRadius}
                          fill={fill}
                          opacity={isHovered ? 1 : 0.9}
                          variants={groupedBarVariants}
                          custom={currentBarIndex}
                          onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                            handleMouseMove(e, compositeKey, {
                              region: getRegion(datum),
                              actual: datum.actual,
                              budget: datum.budget,
                              forecast: datum.forecast,
                            })
                          }
                          onMouseLeave={handleMouseLeave}
                          style={{ cursor: 'pointer' }}
                        />
                      </g>
                    );
                  })}
                </Group>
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
                    const bandX = regionScale(v);
                    return bandX != null ? bandX + regionScale.bandwidth() / 2 : null;
                  }
                  return null;
                },
                resolveY: (v) => valueScale(v) ?? null,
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
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.region}</div>
              <div>Actual: {formatValue(data.actual)}</div>
              <div>Budget: {formatValue(data.budget)}</div>
              <div>Forecast: {formatValue(data.forecast)}</div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} />
    </div>
  );
}
