import React from 'react';
import { scaleLinear } from '@visx/scale';
import { arc as d3Arc } from 'd3-shape';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement, RadialFrame } from '@core/components';
import { getMonth, getSales, resolveData } from './PolarAreaChart.data';
import { createPolarAreaStyles } from './PolarAreaChart.styles';
import { createPolarAreaChartMotion, sectorVariants as __sectorVariants_default, guidelineVariants as __guidelineVariants_default, labelVariants as __labelVariants_default } from './PolarAreaChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

const SECTOR_COUNT = 12;
const ANGLE_PER_SECTOR = (2 * Math.PI) / SECTOR_COUNT;

export function PolarAreaChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createPolarAreaStyles,
    createMotion: createPolarAreaChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const sectorVariants = (motionResult?.sectorVariants ?? __sectorVariants_default) as typeof __sectorVariants_default;
  const guidelineVariants = (motionResult?.guidelineVariants ?? __guidelineVariants_default) as typeof __guidelineVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;
  const { polarAreaData: __data, maxSales } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { sectorColors, sectorStroke, sectorStrokeWidth, sectorFillOpacity, guidelineStroke, guidelineStrokeWidth, label } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ month: string; sales: number }>();

  // Calculate maxRadius for scale (RadialFrame handles dimension guard and centering)
  const maxRadius = Math.min(width, height) / 2 - 60;
  if (maxRadius <= 0) return null;

  // Create radius scale
  const radiusScale = scaleLinear<number>({
    domain: [0, maxSales],
    range: [0, maxRadius],
  });

  // Generate guideline circles
  const guidelineCount = 4;
  const guidelineRadii = Array.from({ length: guidelineCount }, (_, i) =>
    ((i + 1) / guidelineCount) * maxRadius
  );

  return (
    <div style={{ position: 'relative' }}>
      <RadialFrame width={width} height={height} padding={60}>
          {/* Guideline circles */}
          {guidelineRadii.map((r, i) => (
            <AnimatedElement
              key={`guideline-${uid}-${i}`}
              animate={animate}
              element="circle"
              r={r}
              fill="none"
              stroke={guidelineStroke}
              strokeWidth={guidelineStrokeWidth}
              variants={guidelineVariants}
            />
          ))}

          {/* Radial guidelines from center */}
          {__data.map((_, i) => {
            const angle = i * ANGLE_PER_SECTOR - Math.PI / 2;
            const x = Math.cos(angle) * maxRadius;
            const y = Math.sin(angle) * maxRadius;
            return (
              <AnimatedElement
                key={`radial-${uid}-${i}`}
                animate={animate}
                element="line"
                x1={0}
                y1={0}
                x2={x}
                y2={y}
                stroke={guidelineStroke}
                strokeWidth={guidelineStrokeWidth}
                variants={guidelineVariants}
              />
            );
          })}

          {/* Polar area sectors */}
          {__data.map((d, i) => {
            const startAngle = i * ANGLE_PER_SECTOR - Math.PI / 2;
            const endAngle = (i + 1) * ANGLE_PER_SECTOR - Math.PI / 2;
            const outerRadius = radiusScale(getSales(d));
            const fill = sectorColors[i % sectorColors.length];

            // Calculate label position (slightly beyond the max radius)
            const labelAngle = startAngle + ANGLE_PER_SECTOR / 2;
            const labelRadius = maxRadius + 20;
            const labelX = Math.cos(labelAngle) * labelRadius;
            const labelY = Math.sin(labelAngle) * labelRadius;

            const sectorPath = d3Arc()
              .innerRadius(0)
              .outerRadius(outerRadius)({
                startAngle,
                endAngle,
                innerRadius: 0,
                outerRadius,
              } as any) ?? '';

            return (
              <g key={`sector-${uid}-${i}`}>
                {/* Arc sector */}
                <AnimatedElement
                  animate={animate}
                  element="path"
                  d={sectorPath}
                  fill={fill}
                  fillOpacity={sectorFillOpacity}
                  stroke={sectorStroke}
                  strokeWidth={sectorStrokeWidth}
                  variants={sectorVariants}
                  custom={i}
                  style={{ transformOrigin: '0px 0px', cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                    handleMouseMove(e, i, { month: getMonth(d), sales: getSales(d) })
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Month label */}
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={labelX}
                  y={labelY}
                  fill={label.fill}
                  fontSize={label.fontSize}
                  fontFamily={label.fontFamily}
                  fontWeight={label.fontWeight}
                  textAnchor="middle"
                  dominantBaseline="central"
                  pointerEvents="none"
                  variants={labelVariants}
                  custom={i}
                >
                  {getMonth(d)}
                </AnimatedElement>
              </g>
            );
          })}
          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'pixel',
              innerWidth: width,
              innerHeight: height,
              resolveX: (v) => typeof v === 'number' ? v * width : null,
              resolveY: (v) => v * height,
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
      </RadialFrame>
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.month}</div>
            <div>Sales: ${data.sales.toLocaleString()}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
