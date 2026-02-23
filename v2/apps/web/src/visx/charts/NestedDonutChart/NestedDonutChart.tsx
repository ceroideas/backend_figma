import React from 'react';
import { Pie } from '@visx/shape';
import { useChartSetup, useChartTooltip, useSeriesToggle, useChartLegend } from '@core/hooks';
import { ChartTooltip, AnimatedElement, InteractiveLegend, RadialFrame } from '@core/components';
import {
  resolveData,
  getAncestryChain,
} from './NestedDonutChart.data';
import type { ArcDatum } from './NestedDonutChart.data';
import { createNestedDonutStyles } from './NestedDonutChart.styles';
import { createNestedDonutChartMotion, arcVariants as __arcVariants_default, centerTextVariants as __centerTextVariants_default } from './NestedDonutChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface TooltipData {
  chain: string;
  label: string;
  value: number;
  percentage: number;
}

export function NestedDonutChart({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createNestedDonutStyles,
    createMotion: createNestedDonutChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const arcVariants = (motionResult?.arcVariants ?? __arcVariants_default) as typeof __arcVariants_default;
  const centerTextVariants = (motionResult?.centerTextVariants ?? __centerTextVariants_default) as typeof __centerTextVariants_default;
  const { rings, ringTotals, ringArcs } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const {
    parentColorMap,
    middleColorMap,
    outerColorMap,
    centerHoleRatio,
    innerRingRatio,
    middleRingRatio,
    outerRingRatio,
    arcStroke,
    arcStrokeWidth,
    centerLabel,
    centerSub,
  } = mergedStyles;

  /* -- Series toggle for top-level categories -- */
  const topCategories = rings[0] ?? [];
  const seriesKeys = React.useMemo(
    () => topCategories.map((d) => d.label),
    [topCategories],
  );
  const { toggleSeries, isVisible } = useSeriesToggle(seriesKeys);

  /* -- Legend layout -- */
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({
    width,
    height,
    position: 'bottom',
  });

  /* -- Tooltip -- */
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData, string>();

  const radius = Math.min(chartWidth, chartHeight) / 2;

  /* -- Compute concentric ring radii -- */
  const holeRadius = radius * centerHoleRatio;
  const innerOuter = holeRadius + radius * innerRingRatio;
  const middleOuter = innerOuter + radius * middleRingRatio;
  const outerOuter = middleOuter + radius * outerRingRatio;

  const ringRadii = [
    { innerRadius: holeRadius, outerRadius: innerOuter },
    { innerRadius: innerOuter, outerRadius: middleOuter },
    { innerRadius: middleOuter, outerRadius: outerOuter },
  ];

  /* -- Color resolver per ring -- */
  const colorMaps = [parentColorMap, middleColorMap, outerColorMap] as Record<
    string,
    string
  >[];

  const getColor = (d: ArcDatum): string => {
    const map = colorMaps[d.ring];
    return (map && map[d.label]) ?? tokens.colors.textMuted;
  };

  /* -- Filter arcs by visible series (based on top-level parent) -- */
  const getTopParent = (d: ArcDatum): string => {
    if (d.ring === 0) return d.label;
    const chain = getAncestryChain(d);
    return chain.split(' > ')[0];
  };

  const filteredRingArcs = ringArcs.map((arcs) =>
    arcs.filter((d) => isVisible(getTopParent(d))),
  );

  /* -- Legend items for InteractiveLegend -- */
  const legendItems = topCategories.map((d) => ({
    key: d.label,
    label: `${d.label} (${d.value}%)`,
    color: (parentColorMap as Record<string, string>)[d.label] ?? tokens.colors.textMuted,
  }));

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
        <RadialFrame width={chartWidth} height={chartHeight}>
          {(ctx) => (
            <>
              {/* Render 3 concentric rings */}
              {filteredRingArcs.map((arcs, ringIndex) => {
                const { innerRadius, outerRadius } = ringRadii[ringIndex];
                return (
                  <Pie
                    key={`ring-${uid}-${ringIndex}`}
                    data={arcs}
                    pieValue={(d) => d.value}
                    outerRadius={outerRadius}
                    innerRadius={innerRadius}
                    startAngle={0}
                    endAngle={Math.PI * 2}
                    padAngle={0.01}
                    cornerRadius={0}
                    pieSort={null}
                    pieSortValues={null}
                  >
                    {(pie) =>
                      pie.arcs.map((arc, i) => {
                        const datum = arc.data;
                        const key = `${datum.ring}-${datum.label}`;
                        const isHovered = hoveredKey === key;
                        const fill = getColor(datum);

                        // Slightly expand hovered arc
                        const hoveredOuterRadius = outerRadius + 4;
                        const arcGen = isHovered
                          ? pie.path.outerRadius(hoveredOuterRadius)
                          : pie.path.outerRadius(outerRadius);
                        const pathData = arcGen(arc) ?? '';
                        pie.path.outerRadius(outerRadius);

                        const total = ringTotals[datum.ring];
                        const percentage = Math.round((datum.value / total) * 1000) / 10;

                        return (
                          <g key={`arc-${uid}-${ringIndex}-${i}`}>
                            <AnimatedElement
                              animate={animate}
                              element="path"
                              d={pathData}
                              fill={fill}
                              opacity={isHovered ? 1 : 0.9}
                              stroke={arcStroke}
                              strokeWidth={arcStrokeWidth}
                              variants={arcVariants}
                              custom={{ ring: ringIndex, index: i }}
                              style={{
                                transformOrigin: '0px 0px',
                                cursor: 'pointer',
                              }}
                              onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                                handleMouseMove(e, key, {
                                  chain: getAncestryChain(datum),
                                  label: datum.label,
                                  value: datum.value,
                                  percentage,
                                })
                              }
                              onMouseLeave={handleMouseLeave}
                            />
                          </g>
                        );
                      })
                    }
                  </Pie>
                );
              })}

              {/* Center text */}
              <AnimatedElement
                animate={animate}
                element="g"
                variants={centerTextVariants}
              >
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  dy="-0.5em"
                  fill={centerLabel.fill}
                  fontSize={centerLabel.fontSize}
                  fontFamily={centerLabel.fontFamily}
                  fontWeight={centerLabel.fontWeight}
                >
                  Marketing
                </text>
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  dy="1.2em"
                  fill={centerSub.fill}
                  fontSize={centerSub.fontSize}
                  fontFamily={centerSub.fontFamily}
                  fontWeight={centerSub.fontWeight}
                >
                  Budget
                </text>
              </AnimatedElement>

              {/* Annotations */}
              {annotations &&
                annotations.length > 0 &&
                (() => {
                  const resolver: CoordinateResolver = {
                    coordSystem: 'pixel',
                    innerWidth: chartWidth,
                    innerHeight: chartHeight,
                    resolveX: (v) => (typeof v === 'number' ? v * chartWidth : null),
                    resolveY: (v) => v * chartHeight,
                    centerX: ctx.centerX,
                    centerY: ctx.centerY,
                    radius: ctx.radius,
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
            </>
          )}
        </RadialFrame>

        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
              <div>Value: {data.value}</div>
              <div>Share: {data.percentage}%</div>
              <div style={{ fontSize: 11, color: tokens.colors.textMuted, marginTop: 4 }}>
                {data.chain}
              </div>
            </>
          )}
        </ChartTooltip>
      </div>

      <InteractiveLegend
        items={legendItems}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="circle"
        position="bottom"
      />
    </div>
  );
}
