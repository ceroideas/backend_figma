import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getScenario, seriesKeys, seriesLabels, isAccretive, resolveData } from './AccretionDilutionChart.data';
import { createAccretionDilutionStyles } from './AccretionDilutionChart.styles';
import { createAccretionDilutionChartMotion, barVariants as __barVariants_default, lineVariants as __lineVariants_default } from './AccretionDilutionChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface TooltipData {
  scenario: string;
  standaloneEPS: number;
  proFormaNoSynergies: number;
  proFormaWithSynergies: number;
}

export function AccretionDilutionChart({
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
    createStyles: createAccretionDilutionStyles,
    createMotion: createAccretionDilutionChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const lineVariants = (motionResult?.lineVariants ?? __lineVariants_default) as typeof __lineVariants_default;

  const { accretionDilutionData: __data, scenarioDomain, standaloneEPSValue, valueDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, bar, referenceLine, impactLabel } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData, string>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();
  const { hiddenSeries, toggleSeries, isVisible, visibleKeys } = useSeriesToggle(seriesKeys);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'bottom' });

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const scenarioScale = scaleBand({
    domain: scenarioDomain,
    range: [0, innerWidth],
    padding: 0.2,
  });

  const activeSeriesKeys = visibleKeys;
  const seriesScale = scaleBand({
    domain: [...activeSeriesKeys],
    range: [0, scenarioScale.bandwidth()],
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
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }} onTouchStart={markTouch}>
        <CartesianFrame
          width={chartWidth}
          height={chartHeight}
          margin={margin}
          xScale={scenarioScale}
          yScale={valueScale}
          axis={axis}
          grid={grid}
          useSmartAxis
          tickFormatY={((value: unknown) => `$${(value as number).toFixed(2)}`) as (v: unknown) => string}
          onLabelTooltip={onLabelTooltip}
        >
            {__data.map((datum) => {
              const scenarioX = scenarioScale(getScenario(datum)) ?? 0;

              return (
                <Group key={`scenario-${uid}-${getScenario(datum)}`} left={scenarioX}>
                  {activeSeriesKeys.map((seriesKey) => {
                    const seriesX = seriesScale(seriesKey) ?? 0;
                    const value = datum[seriesKey];
                    const barHeight = innerHeight - (valueScale(value) ?? 0);
                    const y = innerHeight - barHeight;
                    const compositeKey = `${getScenario(datum)}-${seriesKey}`;
                    const isHovered = hoveredKey === compositeKey;

                    let fill = bar.colors[seriesKey];
                    if (seriesKey !== 'standaloneEPS') {
                      fill = isAccretive(value, standaloneEPSValue)
                        ? bar.accretiveColor
                        : bar.dilutiveColor;
                      if (seriesKey === 'proFormaNoSynergies') {
                        fill = bar.colors.proFormaNoSynergies;
                      }
                    }

                    const currentBarIndex = barIndex++;

                    return (
                      <g key={`bar-${uid}-${getScenario(datum)}-${seriesKey}`}>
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
                          variants={barVariants}
                          custom={currentBarIndex}
                          onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                            handleMouseMove(e, compositeKey, {
                              scenario: getScenario(datum),
                              standaloneEPS: datum.standaloneEPS,
                              proFormaNoSynergies: datum.proFormaNoSynergies,
                              proFormaWithSynergies: datum.proFormaWithSynergies,
                            })
                          }
                          onMouseLeave={handleMouseLeave}
                          style={{ cursor: 'pointer' }}
                        />

                        {/* Impact label for pro forma with synergies */}
                        {seriesKey === 'proFormaWithSynergies' && (
                          <text
                            x={seriesX + barWidth / 2}
                            y={y - 4}
                            textAnchor="middle"
                            fontSize={impactLabel.fontSize}
                            fontFamily={impactLabel.fontFamily}
                            fontWeight={impactLabel.fontWeight}
                            fill={isAccretive(value, standaloneEPSValue)
                              ? bar.accretiveColor
                              : bar.dilutiveColor}
                          >
                            {value === standaloneEPSValue
                              ? '0%'
                              : `${value > standaloneEPSValue ? '+' : ''}${(
                                  ((value - standaloneEPSValue) / standaloneEPSValue) * 100
                                ).toFixed(1)}%`}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </Group>
              );
            })}

            {/* Standalone EPS reference line */}
            <AnimatedElement
              animate={animate}
              element="line"
              x1={0}
              y1={valueScale(standaloneEPSValue)}
              x2={innerWidth}
              y2={valueScale(standaloneEPSValue)}
              stroke={referenceLine.stroke}
              strokeWidth={referenceLine.strokeWidth}
              strokeDasharray={referenceLine.strokeDasharray}
              variants={lineVariants}
              pointerEvents="none"
            />
            <text
              x={innerWidth + 4}
              y={valueScale(standaloneEPSValue)}
              dominantBaseline="middle"
              fontSize={referenceLine.labelFontSize}
              fontFamily={referenceLine.labelFontFamily}
              fill={referenceLine.labelColor}
            >
              Standalone
            </text>

            {/* Annotations */}
            {annotations && annotations.length > 0 && (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'cartesian',
                innerWidth,
                innerHeight,
                resolveX: (v) => {
                  if (typeof v === 'string') {
                    const bandX = scenarioScale(v);
                    return bandX != null ? bandX + scenarioScale.bandwidth() / 2 : null;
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
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Synergy: {data.scenario}</div>
              <div>Standalone EPS: ${data.standaloneEPS.toFixed(2)}</div>
              <div>Pro Forma (No Syn.): ${data.proFormaNoSynergies.toFixed(2)}</div>
              <div>Pro Forma (With Syn.): ${data.proFormaWithSynergies.toFixed(2)}</div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={seriesKeys.map((k) => ({
          key: k,
          label: seriesLabels[k],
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
