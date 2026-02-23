import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip, AnimatedElement, CartesianFrame, InteractiveLegend } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { scenarios, formatValue, scenarioProbabilities, resolveData } from './ScenarioCompareChart.data';
import type { ScenarioName } from './ScenarioCompareChart.data';
import { createScenarioCompareStyles } from './ScenarioCompareChart.styles';
import { createScenarioCompareChartMotion, barVariants as __barVariants_default, labelVariants as __labelVariants_default } from './ScenarioCompareChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function ScenarioCompareChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createScenarioCompareStyles,
    createMotion: createScenarioCompareChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const { scenarioGroups: __data, scenarioData, metrics, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, bar, valueLabel } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ metric: string; scenario: string; value: number }, string>();

  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const { hiddenSeries, toggleSeries, isVisible, visibleKeys } = useSeriesToggle<ScenarioName>(scenarios);

  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const metricScale = scaleBand({
    domain: metrics,
    range: [0, innerWidth],
    padding: 0.25,
  });

  const scenarioScale = scaleBand({
    domain: visibleKeys,
    range: [0, metricScale.bandwidth()],
    padding: 0.1,
  });

  const maxVal = Math.max(...__data.flatMap((g) => visibleKeys.map((s) => s === 'Bear' ? g.bear : s === 'Base' ? g.base : g.bull)));
  const yScale = scaleLinear({
    domain: [0, maxVal * 1.15],
    range: [innerHeight, 0],
    nice: true,
  });

  const barWidth = scenarioScale.bandwidth();

  const scenarioColor: Record<ScenarioName, string> = {
    Bear: bar.bear,
    Base: bar.base,
    Bull: bar.bull,
  };

  const legendItems = scenarios.map((s) => ({
    key: s,
    label: `${s} (${scenarioProbabilities[s]}%)`,
    color: scenarioColor[s],
  }));

  let barIndex = 0;

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }} onTouchStart={markTouch}>
        <CartesianFrame
          width={chartWidth}
          height={chartHeight}
          margin={margin}
          xScale={metricScale}
          yScale={yScale}
          axis={axis}
          grid={grid}
          useSmartAxis
          tickFormatY={((v: unknown) => `$${Number(v)}M`) as (v: unknown) => string}
          onLabelTooltip={onLabelTooltip}
        >
            {__data.map((group) => {
              const metricX = metricScale(group.metric) ?? 0;
              return visibleKeys.map((scenario) => {
                const value = scenario === 'Bear' ? group.bear : scenario === 'Base' ? group.base : group.bull;
                const x = metricX + (scenarioScale(scenario) ?? 0);
                const barHeight = innerHeight - (yScale(value) ?? 0);
                const y = innerHeight - barHeight;
                const currentIndex = barIndex++;
                const barKey = `${group.metric}-${scenario}`;

                return (
                  <g key={`bar-${uid}-${barKey}`}>
                    <AnimatedElement
                      animate={animate}
                      element="rect"
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      rx={bar.borderRadius}
                      fill={scenarioColor[scenario]}
                      opacity={hoveredKey === barKey ? bar.hoverOpacity : bar.opacity}
                      variants={barVariants}
                      custom={currentIndex}
                      onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                        handleMouseMove(e, barKey, { metric: group.metric, scenario, value })
                      }
                      onMouseLeave={handleMouseLeave}
                      style={{ cursor: 'pointer' }}
                    />
                    <AnimatedElement
                      animate={animate}
                      element="text"
                      x={x + barWidth / 2}
                      y={y - 4}
                      textAnchor="middle"
                      fill={valueLabel.fill}
                      fontSize={valueLabel.fontSize}
                      fontFamily={valueLabel.fontFamily}
                      fontWeight={valueLabel.fontWeight}
                      variants={labelVariants}
                      custom={currentIndex}
                      pointerEvents="none"
                    >
                      {formatValue(group.metric, value)}
                    </AnimatedElement>
                  </g>
                );
              });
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
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.metric}</div>
              <div>{data.scenario}: {formatValue(data.metric, data.value)}</div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={legendItems}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="square"
        position="right"
      />
    </div>
  );
}
