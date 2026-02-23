import React from 'react';
import { Pie } from '@visx/shape';
import { scaleOrdinal } from '@visx/scale';
import type { Variants } from 'framer-motion';
import { useChartSetup, useChartTooltip, useSeriesToggle, useChartLegend } from '@core/hooks';
import type { LegendPosition } from '@core/hooks/useChartLegend';
import { ChartTooltip, AnimatedElement, InteractiveLegend, RadialFrame, AnnotationLayer } from '@core/components';
import type { LegendItem } from '@core/components';
import type { ChartProps, ExportRow, CoordinateResolver } from '@core/types';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TooltipData {
  label: string;
  value: number;
  percentage: number;
}

export interface ArcChartTemplateProps extends ChartProps {
  // Data layer
  data: unknown[];
  valueAccessor: (d: any) => number;
  labelAccessor: (d: any) => string;

  // Arc configuration
  innerRadiusRatio?: number;    // 0 = pie, 0.58 = donut, 0.7 = semi
  startAngle?: number;          // default 0
  endAngle?: number;            // default 2*PI
  padAngle?: number;
  cornerRadius?: number;
  hoverExpansion?: number;      // default 0 (donut uses 6)

  // RadialFrame configuration
  padding?: number;
  centerYRatio?: number;

  // Labels
  showSliceLabels?: boolean;
  labelThreshold?: number;      // min % to show label (default 5)
  labelStyle?: { fill?: string; fontSize?: number; fontFamily?: string; fontWeight?: number };

  // Center text
  showCenterText?: boolean;
  centerText?: string;
  centerSubText?: string;
  centerLabelStyle?: { fill?: string; fontSize?: number; fontFamily?: string; fontWeight?: number };
  centerSubStyle?: { fill?: string; fontSize?: number; fontFamily?: string; fontWeight?: number };

  // Legend
  showLegend?: boolean;
  legendPosition?: LegendPosition;

  // Series toggle (re-trigger animation key)
  enableSeriesToggle?: boolean;

  // Color
  sliceColors: string[];

  // Style/motion factories
  createStyles: (tokens: ThemeTokens, chartTheme: ChartThemeConfig) => any;
  createMotion: (params?: Record<string, unknown>) => Record<string, unknown>;

  // Variant keys in the motion result
  arcVariantsKey?: string;
  arcVariantsDefault: Variants;
  centerTextVariantsKey?: string;
  centerTextVariantsDefault?: Variants;

  // Custom tooltip content
  renderTooltip: (data: TooltipData) => React.ReactNode;

  // Per-arc fill override (for SemiCircleChart background arc)
  fillOverride?: (d: any, index: number, defaultFill: string) => string;
  // Per-arc element override (for SemiCircleChart static background arc)
  renderArc?: (arc: any, index: number, pathData: string, fill: string, arcVariants: Variants, props: {
    animate: boolean;
    handleMouseMove: (e: React.MouseEvent<SVGPathElement>, key: number, data: TooltipData) => void;
    handleMouseLeave: () => void;
    percentage: number;
    uid: string;
  }) => React.ReactNode;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ArcChartTemplate({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides,
  motionOverrides,
  // Data
  data,
  valueAccessor,
  labelAccessor,
  // Arc config
  innerRadiusRatio = 0,
  startAngle = 0,
  endAngle = Math.PI * 2,
  padAngle = 0.01,
  cornerRadius = 0,
  hoverExpansion = 0,
  // Frame
  padding = 20,
  centerYRatio,
  // Labels
  showSliceLabels = true,
  labelThreshold = 5,
  labelStyle,
  // Center text
  showCenterText = false,
  centerText,
  centerSubText,
  centerLabelStyle,
  centerSubStyle,
  // Legend
  showLegend = false,
  legendPosition = 'right',
  enableSeriesToggle = true,
  // Colors
  sliceColors,
  // Factories
  createStyles,
  createMotion,
  arcVariantsKey = 'arcVariants',
  arcVariantsDefault,
  centerTextVariantsKey = 'centerTextVariants',
  centerTextVariantsDefault,
  // Tooltip
  renderTooltip,
  // Overrides
  fillOverride,
  renderArc,
}: ArcChartTemplateProps) {
  const { motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles,
    createMotion,
    styleOverrides,
    motionOverrides,
  });

  const arcVariants = (motionResult?.[arcVariantsKey] as Variants) ?? arcVariantsDefault;
  const centerTextVariants = centerTextVariantsKey
    ? ((motionResult?.[centerTextVariantsKey] as Variants) ?? centerTextVariantsDefault)
    : centerTextVariantsDefault;

  // Series toggle
  const allKeys = data.map((d, i) => labelAccessor(d) || String(i));
  const { isVisible, visibleKeys, toggleSeries } = useSeriesToggle(allKeys);

  const visibleData = enableSeriesToggle ? data.filter((d) => isVisible(labelAccessor(d))) : data;
  const visibleTotal = visibleData.reduce<number>((sum, d) => sum + valueAccessor(d), 0);

  // Tooltip
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData>();

  // Legend layout
  const { chartWidth, chartHeight, flexDirection } = showLegend
    ? useChartLegend({ width, height, position: legendPosition })
    : { chartWidth: width, chartHeight: height, flexDirection: 'row' as const };

  // Color scale
  const colorScale = scaleOrdinal({ domain: allKeys, range: sliceColors });

  // Legend items
  const legendItems: LegendItem[] = showLegend
    ? data.map((d) => ({
        key: labelAccessor(d),
        label: labelAccessor(d),
        color: colorScale(labelAccessor(d)),
      }))
    : [];

  const frameContent = (
    <RadialFrame width={chartWidth} height={chartHeight} padding={padding} centerYRatio={centerYRatio}>
      {(ctx) => {
        const outerRadius = ctx.radius;
        const innerRadius = outerRadius * innerRadiusRatio;

        return (
          <>
            {/* Keyed wrapper for re-triggering animations on series toggle */}
            <g key={enableSeriesToggle ? `arcs-${visibleKeys.join('-')}` : undefined}>
              <Pie
                data={visibleData}
                pieValue={valueAccessor}
                outerRadius={outerRadius}
                innerRadius={innerRadius}
                startAngle={startAngle}
                endAngle={endAngle}
                padAngle={padAngle}
                cornerRadius={cornerRadius}
              >
                {(pie) =>
                  pie.arcs.map((arc, i) => {
                    const label = labelAccessor(arc.data);
                    const value = valueAccessor(arc.data);
                    const percentage = visibleTotal > 0 ? (value / visibleTotal) * 100 : 0;
                    const defaultFill = colorScale(label || String(i));
                    const fill = fillOverride ? fillOverride(arc.data, i, defaultFill) : defaultFill;

                    // Hover expansion
                    let pathData: string;
                    if (hoverExpansion > 0 && hoveredIndex === i) {
                      const expandedGen = pie.path.outerRadius(outerRadius + hoverExpansion);
                      pathData = expandedGen(arc) ?? '';
                      pie.path.outerRadius(outerRadius);
                    } else {
                      pathData = pie.path(arc) ?? '';
                    }

                    // Custom render override
                    if (renderArc) {
                      return (
                        <React.Fragment key={`arc-${uid}-${i}`}>
                          {renderArc(arc, i, pathData, fill, arcVariants, {
                            animate,
                            handleMouseMove,
                            handleMouseLeave,
                            percentage,
                            uid,
                          })}
                        </React.Fragment>
                      );
                    }

                    const [centroidX, centroidY] = pie.path.centroid(arc);
                    const showLabel = showSliceLabels && percentage >= labelThreshold;

                    return (
                      <g key={`arc-${uid}-${i}`}>
                        <AnimatedElement
                          animate={animate}
                          element="path"
                          d={pathData}
                          fill={fill}
                          opacity={hoverExpansion > 0 ? (hoveredIndex === i ? 1 : 0.9) : undefined}
                          variants={arcVariants}
                          custom={i}
                          style={{ transformOrigin: '0px 0px', cursor: 'pointer' }}
                          onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                            handleMouseMove(e, i, { label, value, percentage })
                          }
                          onMouseLeave={handleMouseLeave}
                        />
                        {showLabel && labelStyle && (
                          <text
                            x={centroidX}
                            y={centroidY}
                            dy=".33em"
                            fontSize={labelStyle.fontSize}
                            fontFamily={labelStyle.fontFamily}
                            fontWeight={labelStyle.fontWeight}
                            fill={labelStyle.fill}
                            textAnchor="middle"
                            pointerEvents="none"
                          >
                            {`${Math.round(percentage)}%`}
                          </text>
                        )}
                      </g>
                    );
                  })
                }
              </Pie>
            </g>

            {/* Center text */}
            {showCenterText && centerTextVariants && (
              <AnimatedElement animate={animate} element="g" variants={centerTextVariants}>
                {centerText && centerLabelStyle && (
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    dy={centerSubText ? '-0.5em' : undefined}
                    fill={centerLabelStyle.fill}
                    fontSize={centerLabelStyle.fontSize}
                    fontFamily={centerLabelStyle.fontFamily}
                    fontWeight={centerLabelStyle.fontWeight}
                  >
                    {centerText}
                  </text>
                )}
                {centerSubText && centerSubStyle && (
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    dy="1.2em"
                    fill={centerSubStyle.fill}
                    fontSize={centerSubStyle.fontSize}
                    fontFamily={centerSubStyle.fontFamily}
                    fontWeight={centerSubStyle.fontWeight}
                  >
                    {centerSubText}
                  </text>
                )}
              </AnimatedElement>
            )}

            {/* Annotations */}
            {annotations && annotations.length > 0 && (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'pixel',
                innerWidth: chartWidth,
                innerHeight: chartHeight,
                resolveX: (v) => typeof v === 'number' ? v * chartWidth : null,
                resolveY: (v) => v * chartHeight,
                centerX: ctx.centerX,
                centerY: ctx.centerY,
                radius: outerRadius,
              };
              return (
                <g transform={`translate(${-ctx.centerX}, ${-ctx.centerY})`}>
                  <AnnotationLayer
                    annotations={annotations}
                    resolver={resolver}
                    animate={animate}
                    editorActive={editorActive}
                    selectedId={selectedAnnotationId}
                    onSelect={onAnnotationSelect}
                  />
                </g>
              );
            })()}
          </>
        );
      }}
    </RadialFrame>
  );

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
        {frameContent}
        <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
          {(d) => renderTooltip(d)}
        </ChartTooltip>
      </div>
      {showLegend && (
        <InteractiveLegend
          items={legendItems}
          isVisible={isVisible}
          onToggle={toggleSeries}
          position={legendPosition}
        />
      )}
    </div>
  );
}
