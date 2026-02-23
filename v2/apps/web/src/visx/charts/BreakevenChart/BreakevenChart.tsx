import React from 'react';
import { scaleLinear } from '@visx/scale';
import { LinePath, AreaClosed } from '@visx/shape';
import { curveLinear } from '@visx/curve';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, CartesianFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { resolveData } from './BreakevenChart.data';
import type { BreakevenPoint } from './BreakevenChart.data';
import { createBreakevenStyles } from './BreakevenChart.styles';
import { createBreakevenChartMotion, clipVariants as __clipVariants_default, clipTransition as __clipTransition_default, zoneVariants as __zoneVariants_default, dotVariants as __dotVariants_default, labelVariants as __labelVariants_default } from './BreakevenChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { InteractiveLegend } from '@core/components';

const SERIES_KEYS = ['Revenue', 'Total Cost', 'Fixed Cost'] as const;

interface BreakevenTooltipData {
  units: number;
  revenue: number;
  totalCost: number;
  fixedCost: number;
  profit: number;
}

export function BreakevenChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createBreakevenStyles,
    createMotion: createBreakevenChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const clipVariants = (motionResult?.clipVariants ?? __clipVariants_default) as typeof __clipVariants_default;
  const clipTransition = (motionResult?.clipTransition ?? __clipTransition_default) as typeof __clipTransition_default;
  const zoneVariants = (motionResult?.zoneVariants ?? __zoneVariants_default) as typeof __zoneVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const { breakevenData: __data, xDomain, yDomain, breakevenUnits, breakevenRevenue } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, revenueLine, totalCostLine, fixedCostLine, profitZone, lossZone, breakevenDot, breakevenLine, annotation } = mergedStyles;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<BreakevenTooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();
  const { hiddenSeries, toggleSeries, isVisible } = useSeriesToggle([...SERIES_KEYS]);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({
    domain: xDomain,
    range: [0, innerWidth],
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const bepX = xScale(breakevenUnits);
  const bepY = yScale(breakevenRevenue);

  const profitPoints = __data.filter((d) => d.units >= breakevenUnits);
  const lossPoints = __data.filter((d) => d.units <= breakevenUnits);

  const clipId = `breakeven-clip-${uid}`;

  const seriesColors: Record<string, string> = {
    Revenue: revenueLine.stroke,
    'Total Cost': totalCostLine.stroke,
    'Fixed Cost': fixedCostLine.stroke,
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
          numTicksX={6}
          tickFormatX={((v: unknown) => `${(Number(v) / 1000).toFixed(0)}K`) as (v: unknown) => string}
          tickFormatY={((v: unknown) => `$${(Number(v) / 1000000).toFixed(1)}M`) as (v: unknown) => string}
          onLabelTooltip={onLabelTooltip}
        >
          <defs>
            {animate && (
              <clipPath id={clipId}>
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={0}
                  y={0}
                  height={innerHeight}
                  variants={clipVariants}
                  transition={clipTransition}
                />
              </clipPath>
            )}
          </defs>

          <g clipPath={animate ? `url(#${clipId})` : undefined}>
            {/* Loss zone */}
            {lossPoints.length > 1 && isVisible('Revenue') && isVisible('Total Cost') && (
              <AnimatedElement animate={animate} element="g" variants={zoneVariants}>
                <AreaClosed
                  data={lossPoints}
                  x={(d) => xScale(d.units)}
                  y0={(d) => yScale(d.revenue)}
                  y1={(d) => yScale(d.totalCost)}
                  yScale={yScale}
                  curve={curveLinear}
                  fill={lossZone.fill}
                  opacity={lossZone.opacity}
                />
              </AnimatedElement>
            )}

            {/* Profit zone */}
            {profitPoints.length > 1 && isVisible('Revenue') && isVisible('Total Cost') && (
              <AnimatedElement animate={animate} element="g" variants={zoneVariants}>
                <AreaClosed
                  data={profitPoints}
                  x={(d) => xScale(d.units)}
                  y0={(d) => yScale(d.totalCost)}
                  y1={(d) => yScale(d.revenue)}
                  yScale={yScale}
                  curve={curveLinear}
                  fill={profitZone.fill}
                  opacity={profitZone.opacity}
                />
              </AnimatedElement>
            )}

            {/* Fixed cost line */}
            {isVisible('Fixed Cost') && (
              <LinePath
                data={__data}
                x={(d) => xScale(d.units)}
                y={(d) => yScale(d.fixedCost)}
                curve={curveLinear}
                stroke={fixedCostLine.stroke}
                strokeWidth={fixedCostLine.strokeWidth}
                strokeDasharray={fixedCostLine.strokeDasharray}
              />
            )}

            {/* Total cost line */}
            {isVisible('Total Cost') && (
              <LinePath
                data={__data}
                x={(d) => xScale(d.units)}
                y={(d) => yScale(d.totalCost)}
                curve={curveLinear}
                stroke={totalCostLine.stroke}
                strokeWidth={totalCostLine.strokeWidth}
              />
            )}

            {/* Revenue line */}
            {isVisible('Revenue') && (
              <LinePath
                data={__data}
                x={(d) => xScale(d.units)}
                y={(d) => yScale(d.revenue)}
                curve={curveLinear}
                stroke={revenueLine.stroke}
                strokeWidth={revenueLine.strokeWidth}
              />
            )}

            {/* Breakeven vertical dashed line */}
            <line
              x1={bepX}
              y1={bepY}
              x2={bepX}
              y2={innerHeight}
              stroke={breakevenLine.stroke}
              strokeWidth={breakevenLine.strokeWidth}
              strokeDasharray={breakevenLine.strokeDasharray}
            />

            {/* Transparent overlay for tooltip hit-testing */}
            <rect
              x={0}
              y={0}
              width={innerWidth}
              height={innerHeight}
              fill="transparent"
              pointerEvents="all"
              onMouseMove={(e: React.MouseEvent<SVGRectElement>) => {
                const svgRect = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
                const mouseX = e.clientX - svgRect.left - margin.left;
                const unitValue = xScale.invert(mouseX);
                // Find closest data point
                let closest = __data[0];
                let minDist = Infinity;
                for (const d of __data) {
                  const dist = Math.abs(d.units - unitValue);
                  if (dist < minDist) {
                    minDist = dist;
                    closest = d;
                  }
                }
                const idx = __data.indexOf(closest);
                handleMouseMove(e, idx, {
                  units: closest.units,
                  revenue: closest.revenue,
                  totalCost: closest.totalCost,
                  fixedCost: closest.fixedCost,
                  profit: closest.revenue - closest.totalCost,
                });
              }}
              onMouseLeave={handleMouseLeave}
              style={{ cursor: 'crosshair' }}
            />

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
          </g>

            {/* Breakeven dot */}
            <AnimatedElement
              animate={animate}
              element="circle"
              cx={bepX}
              cy={bepY}
              r={breakevenDot.radius}
              fill={breakevenDot.fill}
              stroke={breakevenDot.stroke}
              strokeWidth={breakevenDot.strokeWidth}
              variants={dotVariants}
              style={{ transformOrigin: `${bepX}px ${bepY}px` }}
            />

            {/* Breakeven annotation label */}
            <AnimatedElement
              animate={animate}
              element="text"
              x={bepX + 8}
              y={bepY - 10}
              fill={annotation.fill}
              fontSize={annotation.fontSize}
              fontFamily={annotation.fontFamily}
              fontWeight={annotation.fontWeight}
              variants={labelVariants}
            >
              {`BEP: ${breakevenUnits.toLocaleString()} units`}
            </AnimatedElement>

            {/* X-axis label */}
            <text
              x={innerWidth / 2}
              y={innerHeight + 36}
              textAnchor="middle"
              fill={axis.labelColor}
              fontSize={axis.labelFontSize}
              fontFamily={axis.labelFontFamily}
            >
              Units Sold
            </text>
        </CartesianFrame>
        <AxisLabelTooltip tooltip={axisTooltip} />
        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                {data.units.toLocaleString()} units
              </div>
              <div>Revenue: ${data.revenue.toLocaleString()}</div>
              <div>Total Cost: ${data.totalCost.toLocaleString()}</div>
              <div>Fixed Cost: ${data.fixedCost.toLocaleString()}</div>
              <div style={{ marginTop: 4, fontWeight: 600, color: data.profit >= 0 ? tokens.colors.positive : tokens.colors.negative }}>
                {data.profit >= 0 ? 'Profit' : 'Loss'}: ${Math.abs(data.profit).toLocaleString()}
              </div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={SERIES_KEYS.map(k => ({ key: k, label: k, color: seriesColors[k] }))}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="line"
        position="right"
      />
    </div>
  );
}
