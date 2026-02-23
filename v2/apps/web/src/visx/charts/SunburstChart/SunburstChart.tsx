import React, { useMemo } from 'react';
import { hierarchy, partition as d3Partition } from 'd3-hierarchy';
import { arc as d3Arc } from 'd3-shape';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement, RadialFrame } from '@core/components';
import { resolveData } from './SunburstChart.data';
import type { SunburstDatum } from './SunburstChart.data';
import { createSunburstStyles } from './SunburstChart.styles';
import { createSunburstChartMotion, ringVariants as __ringVariants_default, centerTextVariants as __centerTextVariants_default } from './SunburstChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface SunburstTooltipData {
  name: string;
  value: number;
  path: string;
}

export function SunburstChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createSunburstStyles,
    createMotion: createSunburstChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const ringVariants = (motionResult?.ringVariants ?? __ringVariants_default) as typeof __ringVariants_default;
  const centerTextVariants = (motionResult?.centerTextVariants ?? __centerTextVariants_default) as typeof __centerTextVariants_default;

  const { sunburstData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { departmentColors, levelOpacity, centerText, centerSub, arcStroke, arcStrokeWidth } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<SunburstTooltipData, string>({ mode: 'fixed' });

  const radius = Math.min(width, height) / 2;

  // Build hierarchy and partition layout
  const root = useMemo(() => {
    if (radius <= 0) return null;
    const hierarchyRoot = hierarchy<SunburstDatum>(__data)
      .sum((d) => d.value ?? 0)
      .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

    const partitionLayout = d3Partition<SunburstDatum>()
      .size([2 * Math.PI, radius]);

    return partitionLayout(hierarchyRoot);
  }, [radius, __data]);

  // Arc generator
  const arcGenerator = d3Arc<any>()
    .startAngle((d) => d.x0)
    .endAngle((d) => d.x1)
    .innerRadius((d) => d.y0)
    .outerRadius((d) => d.y1);

  // Get department color for a node
  const getNodeColor = (node: any): string => {
    let current = node;
    while (current.depth > 1 && current.parent) {
      current = current.parent;
    }
    if (current.depth === 1) {
      return departmentColors[current.data.name] ?? tokens.colors.series.violet;
    }
    return tokens.colors.border;
  };

  if (!root) return null;

  return (
    <div style={{ position: 'relative' }}>
      <RadialFrame width={width} height={height}>
        {(ctx) => (
          <>
            {root.descendants().filter(d => d.depth > 0).map((node, i) => {
              const pathData = arcGenerator(node as any) ?? '';
              const fill = getNodeColor(node);
              const opacity = levelOpacity[node.depth] ?? 0.5;
              const isHovered = hoveredKey === node.data.name;

              const buildPath = () => {
                const pathParts: string[] = [];
                let current: any = node;
                while (current) {
                  pathParts.unshift(current.data.name);
                  current = current.parent;
                }
                return pathParts.join(' → ');
              };

              return (
                <g key={`arc-${uid}-${i}`}>
                  <AnimatedElement
                    animate={animate}
                    element="path"
                    d={pathData}
                    fill={fill}
                    opacity={isHovered ? 1 : opacity}
                    stroke={arcStroke}
                    strokeWidth={arcStrokeWidth}
                    variants={ringVariants}
                    custom={node.depth}
                    style={{
                      transformOrigin: '0px 0px',
                      cursor: 'pointer',
                    }}
                    onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                      handleMouseMove(e, node.data.name, {
                        name: node.data.name,
                        value: node.value ?? 0,
                        path: buildPath(),
                      })
                    }
                    onMouseLeave={handleMouseLeave}
                  />
                </g>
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
                fill={centerText.fill}
                fontSize={centerText.fontSize}
                fontFamily={centerText.fontFamily}
                fontWeight={centerText.fontWeight}
              >
                {__data.name}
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
                Organization
              </text>
            </AnimatedElement>

            {/* Annotations */}
            {annotations && annotations.length > 0 && (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'pixel',
                innerWidth: width,
                innerHeight: height,
                resolveX: (v) => typeof v === 'number' ? v * width : null,
                resolveY: (v) => v * height,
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.name}</div>
            <div>Headcount: {data.value}</div>
            <div style={{ fontSize: 11, color: tokens.colors.textMuted, marginTop: 4 }}>{data.path}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
