import React from 'react';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { getValue, getStage, resolveData } from './FunnelChart.data';
import { createFunnelStyles } from './FunnelChart.styles';
import { createFunnelChartMotion, stageVariants as __stageVariants_default, labelVariants as __labelVariants_default } from './FunnelChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function FunnelChart({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createFunnelStyles,
    createMotion: createFunnelChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const stageVariants = (motionResult?.stageVariants ?? __stageVariants_default) as typeof __stageVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;
  const { funnelData: __data, maxValue } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, stageColors, stageGap, label, value, percentage } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ stage: string; value: number; percentage: number; conversionRate: number }>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;
  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const numStages = __data.length;
  const totalGapHeight = (numStages - 1) * stageGap;
  const stageHeight = (innerHeight - totalGapHeight) / numStages;

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {__data.map((d, i) => {
            const stageValue = getValue(d);
            const stageName = getStage(d);
            const stageWidth = (stageValue / maxValue) * innerWidth;
            const stageX = (innerWidth - stageWidth) / 2;
            const stageY = i * (stageHeight + stageGap);
            const fill = stageColors[i % stageColors.length];
            const isHovered = hoveredIndex === i;
            const pct = Math.round((stageValue / maxValue) * 1000) / 10;
            const convRate = i === 0 ? 100 : Math.round((stageValue / __data[i - 1].value) * 1000) / 10;

            const pathData = `M ${stageX} ${stageY} L ${stageX + stageWidth} ${stageY} L ${stageX + stageWidth} ${stageY + stageHeight} L ${stageX} ${stageY + stageHeight} Z`;

            return (
              <g key={`stage-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="path"
                  d={pathData}
                  fill={fill}
                  opacity={isHovered ? 1 : 0.92}
                  variants={stageVariants}
                  custom={i}
                  style={{
                    transformOrigin: `${stageX + stageWidth / 2}px ${stageY + stageHeight / 2}px`,
                    cursor: 'pointer',
                  }}
                  onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                    handleMouseMove(e, i, { stage: stageName, value: stageValue, percentage: pct, conversionRate: convRate })
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Labels inside each stage */}
                <AnimatedElement
                  animate={animate}
                  element="g"
                  variants={labelVariants}
                  custom={i}
                >
                  <text
                    x={innerWidth / 2}
                    y={stageY + stageHeight / 2 - 12}
                    fill={label.fill}
                    fontSize={label.fontSize}
                    fontFamily={label.fontFamily}
                    fontWeight={label.fontWeight}
                    textAnchor="middle"
                    dominantBaseline="central"
                    pointerEvents="none"
                  >
                    {stageName}
                  </text>
                  <text
                    x={innerWidth / 2}
                    y={stageY + stageHeight / 2 + 4}
                    fill={value.fill}
                    fontSize={value.fontSize}
                    fontFamily={value.fontFamily}
                    fontWeight={value.fontWeight}
                    textAnchor="middle"
                    dominantBaseline="central"
                    pointerEvents="none"
                  >
                    {stageValue.toLocaleString()}
                  </text>
                  <text
                    x={innerWidth / 2}
                    y={stageY + stageHeight / 2 + 16}
                    fill={percentage.fill}
                    fontSize={percentage.fontSize}
                    fontFamily={percentage.fontFamily}
                    fontWeight={percentage.fontWeight}
                    opacity={percentage.opacity}
                    textAnchor="middle"
                    dominantBaseline="central"
                    pointerEvents="none"
                  >
                    {pct}% of total
                  </text>
                </AnimatedElement>
              </g>
            );
          })}
        </Group>

        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'pixel',
            innerWidth,
            innerHeight,
            resolveX: (v) => (typeof v === 'number' ? v * innerWidth : null),
            resolveY: (v) => v * innerHeight,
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
      </svg>
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.stage}</div>
            <div>Value: {data.value.toLocaleString()}</div>
            <div>% of Total: {data.percentage}%</div>
            <div>Conversion: {data.conversionRate}%</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
