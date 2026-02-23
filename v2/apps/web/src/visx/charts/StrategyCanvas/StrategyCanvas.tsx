import React from 'react';
import { Bar } from '@visx/shape';
import { scaleBand, scaleLinear } from '@visx/scale';
import { GridRows } from '@visx/grid';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { SmartAxisBottom, SmartAxisLeft, useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { InteractiveLegend } from '@core/components';
import { resolveData } from './StrategyCanvas.data';
import type { StrategyCanvasDatum } from './StrategyCanvas.data';
import { createStrategyCanvasStyles } from './StrategyCanvas.styles';
import { createStrategyCanvasMotion, pathVariants as __pathVariants_default, dotVariants as __dotVariants_default } from './StrategyCanvas.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface TooltipDatum {
  factor: string;
  values: { name: string; value: number; color: string }[];
}

export function StrategyCanvas({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createStrategyCanvasStyles,
    createMotion: createStrategyCanvasMotion,
    styleOverrides,
    motionOverrides,
  });

  const pathVariants = (motionResult?.pathVariants ?? __pathVariants_default) as typeof __pathVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;

  const { competitors: __data, factors: __factors, yDomain: __yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const seriesKeys = React.useMemo(() => __data.map((c) => c.name), [__data]);
  const { toggleSeries, isVisible } = useSeriesToggle(seriesKeys);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });

  const { margin, axis, grid } = mergedStyles;
  const { handleMouseMove, handleMouseLeave, tooltipProps } = useChartTooltip<TooltipDatum, string>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand<string>({
    domain: __factors,
    range: [0, innerWidth],
    padding: 0,
  });

  const yScale = scaleLinear<number>({
    domain: __yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const getX = (factor: string) => (xScale(factor) ?? 0) + xScale.bandwidth() / 2;
  const getY = (value: number) => yScale(value) ?? 0;

  const getSeriesColor = (comp: StrategyCanvasDatum) => {
    const entry = mergedStyles.series[comp.name];
    return entry ? entry.color : tokens.colors.textMuted;
  };

  const handleTooltip = (event: React.TouchEvent<SVGRectElement> | React.MouseEvent<SVGRectElement>) => {
    const svgRect = (event.currentTarget.ownerSVGElement ?? event.currentTarget).getBoundingClientRect();
    const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
    const chartX = clientX - svgRect.left - margin.left;

    let nearestFactor = __factors[0];
    let minDist = Infinity;
    for (const factor of __factors) {
      const fx = getX(factor);
      const dist = Math.abs(chartX - fx);
      if (dist < minDist) {
        minDist = dist;
        nearestFactor = factor;
      }
    }

    const factorIndex = __factors.indexOf(nearestFactor);
    const values = __data
      .filter((c) => isVisible(c.name))
      .map((c) => ({
        name: c.name,
        value: c.values[factorIndex],
        color: getSeriesColor(c),
      }));

    handleMouseMove(event, nearestFactor, { factor: nearestFactor, values });
  };

  const visibleData = __data.filter((c) => isVisible(c.name));

  const legendItems = __data.map((c) => ({
    key: c.name,
    label: mergedStyles.series[c.name]?.label ?? c.name,
    color: getSeriesColor(c),
  }));

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }} onTouchStart={markTouch}>
        <svg width={chartWidth} height={chartHeight} style={{ overflow: 'visible' }}>
          <Group left={margin.left} top={margin.top}>
            <GridRows
              scale={yScale}
              width={innerWidth}
              stroke={grid.stroke}
              strokeOpacity={grid.strokeOpacity}
              strokeDasharray={grid.strokeDasharray}
              numTicks={5}
            />

            {visibleData.map((comp, si) => {
              const color = getSeriesColor(comp);
              const lineData = __factors.map((f, fi) => ({
                factor: f,
                value: comp.values[fi],
              }));

              return (
                <g key={`series-${uid}-${comp.name}`}>
                  <AnimatedElement
                    animate={animate}
                    element="path"
                    d={
                      lineData
                        .map((d, j) => {
                          const px = getX(d.factor);
                          const py = getY(d.value);
                          return j === 0 ? `M${px},${py}` : `L${px},${py}`;
                        })
                        .join(' ')
                    }
                    fill="none"
                    stroke={color}
                    strokeWidth={mergedStyles.strokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    variants={pathVariants}
                    custom={si}
                  />

                  {lineData.map((d, di) => {
                    const px = getX(d.factor);
                    const py = getY(d.value);

                    return (
                      <AnimatedElement
                        key={`dot-${uid}-${comp.name}-${di}`}
                        animate={animate}
                        element="circle"
                        cx={px}
                        cy={py}
                        r={mergedStyles.dotRadius}
                        fill={color}
                        fillOpacity={mergedStyles.dotFillOpacity}
                        stroke={tokens.colors.surface}
                        strokeWidth={2}
                        variants={dotVariants}
                        custom={{ seriesIndex: si, dotIndex: di }}
                      />
                    );
                  })}
                </g>
              );
            })}

            {annotations && annotations.length > 0 && (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'cartesian',
                innerWidth,
                innerHeight,
                resolveX: (v) => {
                  if (typeof v === 'string') {
                    return getX(v);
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

            <line
              x1={0}
              y1={innerHeight}
              x2={innerWidth}
              y2={innerHeight}
              stroke={axis.baselineStroke}
              strokeWidth={axis.baselineWidth}
            />

            <SmartAxisBottom
              top={innerHeight}
              scale={xScale}
              innerWidth={innerWidth}
              innerHeight={innerHeight}
              stroke="transparent"
              tickStroke="transparent"
              tickLength={0}
              hideAxisLine
              hideTicks
              tickLabelProps={{
                fill: axis.tickLabelColor,
                fontSize: axis.tickLabelFontSize,
                fontFamily: axis.tickLabelFontFamily,
                textAnchor: 'middle' as const,
                dy: '0.75em',
              }}
              onLabelTooltip={onLabelTooltip}
            />
            <SmartAxisLeft
              scale={yScale}
              numTicks={5}
              marginLeft={margin.left}
              stroke={axis.stroke}
              tickStroke={axis.tickStroke}
              tickLength={axis.tickLength}
              hideAxisLine
              hideTicks
              tickLabelProps={{
                fill: axis.tickLabelColor,
                fontSize: axis.tickLabelFontSize,
                fontFamily: axis.tickLabelFontFamily,
                textAnchor: 'end' as const,
                dx: '-0.5em',
                dy: '0.25em',
              }}
            />

            <Bar
              x={0}
              y={0}
              width={innerWidth}
              height={innerHeight}
              fill="transparent"
              onMouseMove={handleTooltip}
              onTouchMove={handleTooltip}
              onMouseLeave={handleMouseLeave}
              onTouchEnd={handleMouseLeave}
            />

            {tooltipProps.tooltipOpen && tooltipProps.tooltipData && (
              <line
                x1={getX(tooltipProps.tooltipData.factor)}
                y1={0}
                x2={getX(tooltipProps.tooltipData.factor)}
                y2={innerHeight}
                stroke={tokens.colors.border}
                strokeDasharray="3,3"
                pointerEvents="none"
              />
            )}
          </Group>
        </svg>
        <AxisLabelTooltip tooltip={axisTooltip} />
        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                {data.factor}
              </div>
              {data.values.map((v) => (
                <div key={v.name} style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      style={{
                        display: 'inline-block',
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: v.color,
                      }}
                    />
                    {v.name}
                  </span>
                  <strong style={{ color: v.color }}>
                    {v.value}
                  </strong>
                </div>
              ))}
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={legendItems}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="circle"
        position="right"
      />
    </div>
  );
}
