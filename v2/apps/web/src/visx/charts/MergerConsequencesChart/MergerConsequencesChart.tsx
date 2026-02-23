import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { AnnotationLayer } from '@core/components';
import { getMetric, seriesKeys, seriesLabels, getPercentChange, formatMetricValue, resolveData } from './MergerConsequencesChart.data';
import type { MergerConsequencesDatum } from './MergerConsequencesChart.data';
import { createMergerConsequencesStyles } from './MergerConsequencesChart.styles';
import { createMergerConsequencesChartMotion, barVariants as __barVariants_default, labelVariants as __labelVariants_default } from './MergerConsequencesChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';

interface TooltipData {
  metric: string;
  acquirerStandalone: string;
  proForma: string;
  change: string;
}

export function MergerConsequencesChart({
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
    createStyles: createMergerConsequencesStyles,
    createMotion: createMergerConsequencesChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const { mergerData: __data, metricDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, bar, changeLabel, legend } = mergedStyles;

  const allSeriesKeys = [...seriesKeys] as string[];
  const { hiddenSeries, toggleSeries, isVisible } = useSeriesToggle(allSeriesKeys);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'bottom' });

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData, string>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const visibleSeriesKeys = allSeriesKeys.filter(isVisible);

  const metricScale = scaleBand({
    domain: metricDomain,
    range: [0, innerWidth],
    padding: 0.25,
  });

  const seriesScale = scaleBand({
    domain: visibleSeriesKeys,
    range: [0, metricScale.bandwidth()],
    padding: bar.innerPadding,
  });

  const normalizedScale = scaleLinear({
    domain: [0, 1],
    range: [innerHeight, 0],
  });

  const barWidth = seriesScale.bandwidth();

  let barIndex = 0;

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }} onTouchStart={markTouch}>
        <CartesianFrame
          width={chartWidth}
          height={chartHeight}
          margin={margin}
          xScale={metricScale}
          yScale={normalizedScale}
          axis={axis}
          grid={grid}
          useSmartAxis
          numTicksY={4}
          onLabelTooltip={onLabelTooltip}
        >
            {__data.map((datum) => {
              const metricX = metricScale(getMetric(datum)) ?? 0;
              const localMax = Math.max(
                ...visibleSeriesKeys.map((k) => (datum as any)[k] as number || 0),
              );

              return (
                <Group key={`metric-${uid}-${getMetric(datum)}`} left={metricX}>
                  {visibleSeriesKeys.map((seriesKey) => {
                    const seriesX = seriesScale(seriesKey) ?? 0;
                    const value = (datum as any)[seriesKey] as number;
                    const normalizedValue = localMax > 0 ? value / localMax : 0;
                    const bHeight = innerHeight - (normalizedScale(normalizedValue) ?? 0);
                    const y = innerHeight - bHeight;
                    const isHovered = hoveredKey === `${getMetric(datum)}-${seriesKey}`;
                    const fill = bar.colors[seriesKey];
                    const currentBarIndex = barIndex++;

                    return (
                      <g key={`bar-${uid}-${getMetric(datum)}-${seriesKey}`}>
                        <AnimatedElement
                          animate={animate}
                          element="rect"
                          x={seriesX}
                          y={y}
                          width={barWidth}
                          height={bHeight}
                          rx={bar.borderRadius}
                          fill={fill}
                          opacity={isHovered ? 1 : 0.9}
                          variants={barVariants}
                          custom={currentBarIndex}
                          onMouseMove={(e: React.MouseEvent<SVGRectElement>) => {
                            const pctChange = getPercentChange(datum);
                            handleMouseMove(e, `${getMetric(datum)}-${seriesKey}`, {
                              metric: datum.metric,
                              acquirerStandalone: formatMetricValue(datum.acquirerStandalone, datum.unit),
                              proForma: formatMetricValue(datum.proForma, datum.unit),
                              change: `${pctChange >= 0 ? '+' : ''}${pctChange.toFixed(1)}%`,
                            });
                          }}
                          onMouseLeave={handleMouseLeave}
                          style={{ cursor: 'pointer' }}
                        />
                        {/* Value label above bar */}
                        <text
                          x={seriesX + barWidth / 2}
                          y={y - 4}
                          textAnchor="middle"
                          fontSize={mergedStyles.metricValue.fontSize}
                          fontFamily={mergedStyles.metricValue.fontFamily}
                          fill={mergedStyles.metricValue.fill}
                          pointerEvents="none"
                        >
                          {formatMetricValue(value, datum.unit)}
                        </text>
                      </g>
                    );
                  })}

                  {/* Percentage change label above the pair */}
                  {visibleSeriesKeys.length === 2 && (() => {
                    const pctChange = getPercentChange(datum);
                    const pairCenterX = metricScale.bandwidth() / 2;
                    const pairIndex = __data.indexOf(datum);
                    const changeColor = pctChange >= 0
                      ? changeLabel.positiveColor
                      : changeLabel.negativeColor;

                    return (
                      <AnimatedElement
                        animate={animate}
                        element="text"
                        x={pairCenterX}
                        y={-8}
                        textAnchor="middle"
                        fontSize={changeLabel.fontSize}
                        fontFamily={changeLabel.fontFamily}
                        fontWeight={changeLabel.fontWeight}
                        fill={changeColor}
                        variants={labelVariants}
                        custom={pairIndex}
                        pointerEvents="none"
                      >
                        {pctChange >= 0 ? '+' : ''}{pctChange.toFixed(1)}%
                      </AnimatedElement>
                    );
                  })()}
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
                    const bandX = metricScale(v);
                    return bandX != null ? bandX + metricScale.bandwidth() / 2 : null;
                  }
                  return null;
                },
                resolveY: (v) => normalizedScale(v) ?? null,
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
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.metric}</div>
              <div>Standalone: {data.acquirerStandalone}</div>
              <div>Pro Forma: {data.proForma}</div>
              <div>Change: {data.change}</div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={allSeriesKeys.map((k) => ({
          key: k,
          label: seriesLabels[k] || k,
          color: bar.colors[k],
        }))}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="square"
        position="bottom"
      />
    </div>
  );
}
