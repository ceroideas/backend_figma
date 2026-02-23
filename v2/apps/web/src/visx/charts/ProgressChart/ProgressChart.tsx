import React from 'react';
import { Group } from '@visx/group';
import { arc as d3Arc } from 'd3-shape';
import { useChartSetup, useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, RadialFrame } from '@core/components';
import { getMetric, getPercentage, resolveData } from './ProgressChart.data';
import { createProgressStyles } from './ProgressChart.styles';
import { createProgressChartMotion, arcVariants as __arcVariants_default, centerTextVariants as __centerTextVariants_default } from './ProgressChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

const START_ANGLE = -Math.PI / 2; // -90 degrees (top)

export function ProgressChart({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createProgressStyles,
    createMotion: createProgressChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const arcVariants = (motionResult?.arcVariants ?? __arcVariants_default) as typeof __arcVariants_default;
  const centerTextVariants = (motionResult?.centerTextVariants ?? __centerTextVariants_default) as typeof __centerTextVariants_default;
  const { progressData: __data, overallScore } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { ringColors, backgroundRing, ringWidth, ringGap, label, centerLabel, centerSub, legend } = mergedStyles;

  const { hoveredKey: hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ metric: string; percentage: number }>();

  const legendHeight = 40;
  const chartAreaHeight = height - legendHeight;

  const outerRadius = Math.min(width, chartAreaHeight) / 2 - 10;

  if (outerRadius <= 0) return null;

  // Calculate ring positions from outermost to innermost
  const rings = __data.map((datum, i) => {
    const ringOuterRadius = outerRadius - i * (ringWidth + ringGap);
    const ringInnerRadius = ringOuterRadius - ringWidth;
    const percentage = getPercentage(datum);
    const endAngle = START_ANGLE + (percentage / 100) * Math.PI * 2;
    const color = ringColors[i % ringColors.length];

    return {
      datum,
      ringOuterRadius,
      ringInnerRadius,
      percentage,
      endAngle,
      color,
    };
  });

  return (
    <div style={{ position: 'relative' }}>
      <RadialFrame width={width} height={chartAreaHeight} padding={10}>
        {(ctx) => (<>
          {/* Background rings (full circles) */}
          {rings.map((ring, i) => {
            const bgPath = d3Arc()
              .innerRadius(ring.ringInnerRadius)
              .outerRadius(ring.ringOuterRadius)
              .cornerRadius(0)({
                startAngle: 0,
                endAngle: Math.PI * 2,
                innerRadius: ring.ringInnerRadius,
                outerRadius: ring.ringOuterRadius,
              } as any) ?? '';

            return (
              <g key={`bg-ring-${uid}-${i}`}>
                <path d={bgPath} fill={backgroundRing} />
              </g>
            );
          })}

          {/* Foreground rings (progress arcs) */}
          {rings.map((ring, i) => {
            const pathData = d3Arc()
              .innerRadius(ring.ringInnerRadius)
              .outerRadius(ring.ringOuterRadius)
              .cornerRadius(0)({
                startAngle: START_ANGLE,
                endAngle: ring.endAngle,
                innerRadius: ring.ringInnerRadius,
                outerRadius: ring.ringOuterRadius,
              } as any) ?? '';

            // Calculate label position at the end of the arc
            const labelAngle = ring.endAngle;
            const labelRadius = ring.ringOuterRadius + 25;
            const labelX = Math.cos(labelAngle) * labelRadius;
            const labelY = Math.sin(labelAngle) * labelRadius;

            return (
              <g key={`fg-ring-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="path"
                  d={pathData}
                  fill={ring.color}
                  opacity={hoveredIndex === i ? 1 : 0.9}
                  variants={arcVariants}
                  custom={i}
                  style={{ cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                    handleMouseMove(e, i, {
                      metric: getMetric(ring.datum),
                      percentage: Math.round(ring.percentage * 10) / 10,
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Percentage label at end of arc */}
                <text
                  x={labelX}
                  y={labelY}
                  fill={label.fill}
                  fontSize={label.fontSize}
                  fontFamily={label.fontFamily}
                  fontWeight={label.fontWeight}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {`${Math.round(ring.percentage)}%`}
                </text>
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
              fill={centerLabel.fill}
              fontSize={centerLabel.fontSize}
              fontFamily={centerLabel.fontFamily}
              fontWeight={centerLabel.fontWeight}
            >
              {`${overallScore}%`}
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
              Overall Score
            </text>
          </AnimatedElement>

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'pixel',
              innerWidth: width,
              innerHeight: chartAreaHeight,
              resolveX: (v) => typeof v === 'number' ? v * width : null,
              resolveY: (v) => v * chartAreaHeight,
              centerX: ctx.centerX,
              centerY: ctx.centerY,
              radius: outerRadius,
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
        </>)}
      </RadialFrame>

      {/* Legend */}
      <svg width={width} height={legendHeight} style={{ overflow: 'visible' }}>
        <Group top={8} left={width / 2}>
          {__data.map((d, i) => {
            const totalLegendWidth = __data.length * legend.itemWidth;
            const startX = -totalLegendWidth / 2;
            const x = startX + i * legend.itemWidth;
            const color = ringColors[i % ringColors.length];

            return (
              <g key={`legend-${uid}-${i}`} transform={`translate(${x}, 0)`}>
                <circle cx={6} cy={6} r={5} fill={color} />
                <text
                  x={16}
                  y={10}
                  fontSize={legend.fontSize}
                  fontFamily={legend.fontFamily}
                  fill={legend.fill}
                >
                  {getMetric(d)}
                </text>
              </g>
            );
          })}
        </Group>
      </svg>
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.metric}</div>
            <div>Completion: {data.percentage}%</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
