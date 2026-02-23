import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getQuarter, getSaas, getServices, getHardware, getLicensing, productLines, productLabels, type ProductLine, resolveData } from './StackedBarChart.data';
import { createStackedBarStyles } from './StackedBarChart.styles';
import { createStackedBarChartMotion, stackedBarVariants as __stackedBarVariants_default } from './StackedBarChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useSeriesToggle } from '@core/hooks';
import { InteractiveLegend } from '@core/components';
import type { LegendItem } from '@core/components';

interface StackedSegment {
  quarter: string;
  product: ProductLine;
  y0: number;
  y1: number;
  value: number;
}

function formatValue(value: number): string {
  if (value >= 1000) return `$${Math.round(value / 1000)}K`;
  return `$${value}`;
}

export function StackedBarChart({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createStackedBarStyles,
    createMotion: createStackedBarChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const stackedBarVariants = (motionResult?.stackedBarVariants ?? __stackedBarVariants_default) as typeof __stackedBarVariants_default;
  const { stackedBarData: __data, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, bar, series, legend } = mergedStyles;
  const { isVisible, visibleKeys, toggleSeries } = useSeriesToggle(productLines);
  const legendItems: LegendItem[] = productLines.map((key) => ({
    key,
    label: productLabels[key],
    color: series[key],
  }));
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ quarter: string; values: Record<string, number> }, string>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand({
    domain: xDomain,
    range: [0, innerWidth],
    padding: 0.3,
  });

  // Manually compute stacked segments (only for visible product lines)
  const segments: StackedSegment[] = [];
  __data.forEach((d) => {
    const quarter = getQuarter(d);
    const values = {
      saas: getSaas(d),
      services: getServices(d),
      hardware: getHardware(d),
      licensing: getLicensing(d),
    };

    let cumulative = 0;
    productLines.forEach((product) => {
      if (!isVisible(product)) return;
      const value = values[product];
      segments.push({
        quarter,
        product,
        y0: cumulative,
        y1: cumulative + value,
        value,
      });
      cumulative += value;
    });
  });

  const visibleMaxY = Math.max(...__data.map((d) => {
    const values = { saas: getSaas(d), services: getServices(d), hardware: getHardware(d), licensing: getLicensing(d) };
    return visibleKeys.reduce((sum, k) => sum + values[k], 0);
  })) * 1.1;

  const yScale = scaleLinear({
    domain: [0, visibleMaxY],
    range: [innerHeight, 0],
    nice: true,
  });

  const barWidth = xScale.bandwidth();

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }} onTouchStart={markTouch}>
        <CartesianFrame
          width={chartWidth} height={chartHeight} margin={margin}
          xScale={xScale} yScale={yScale}
          axis={axis} grid={grid}
          useSmartAxis
          tickFormatY={(v) => formatValue(v as number)}
          onLabelTooltip={onLabelTooltip}
        >
            {/* Stacked bars — keyed on visibleKeys to re-trigger animations on toggle */}
            <g key={`bars-${visibleKeys.join('-')}`}>
            {segments.map((segment, i) => {
              const x = xScale(segment.quarter) ?? 0;
              const y0 = yScale(segment.y0) ?? 0;
              const y1 = yScale(segment.y1) ?? 0;
              const segmentHeight = y0 - y1;
              const segmentKey = `${segment.quarter}-${segment.product}`;
              const isHovered = hoveredKey === segmentKey;
              // Stable stagger: quarter position × visible series + product position
              const quarterIdx = xDomain.indexOf(segment.quarter);
              const productIdx = visibleKeys.indexOf(segment.product);
              const stagger = quarterIdx * visibleKeys.length + productIdx;

              // Get all values for this quarter for tooltip
              const datum = __data.find((d) => getQuarter(d) === segment.quarter);

              return (
                <g key={`segment-${uid}-${segment.quarter}-${segment.product}`}>
                  <AnimatedElement
                    animate={animate}
                    element="rect"
                    x={x}
                    y={y1}
                    width={barWidth}
                    height={segmentHeight}
                    fill={series[segment.product]}
                    opacity={isHovered ? 1 : 0.9}
                    variants={stackedBarVariants}
                    custom={stagger}
                    onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                      handleMouseMove(e, segmentKey, {
                        quarter: segment.quarter,
                        values: datum ? {
                          SaaS: getSaas(datum),
                          Services: getServices(datum),
                          Hardware: getHardware(datum),
                          Licensing: getLicensing(datum),
                        } : {},
                      })
                    }
                    onMouseLeave={handleMouseLeave}
                    style={{ cursor: 'pointer' }}
                  />
                </g>
              );
            })}
            </g>

            {/* Annotations */}
            {annotations && annotations.length > 0 && (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'cartesian',
                innerWidth,
                innerHeight,
                resolveX: (v) => {
                  if (typeof v === 'string') {
                    const bandX = xScale(v);
                    return bandX != null ? bandX + xScale.bandwidth() / 2 : null;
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
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                {data.quarter}
              </div>
              {Object.entries(data.values).map(([product, value]) => (
                <div key={product}>
                  {product}: {formatValue(value)}
                </div>
              ))}
              <div style={{ marginTop: 4, paddingTop: 4, borderTop: `1px solid ${tokens.colors.border}`, fontWeight: 600 }}>
                Total: {formatValue(
                  Object.values(data.values).reduce((sum, v) => sum + v, 0)
                )}
              </div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} />
    </div>
  );
}
