import React from 'react';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { getStage, getCount, getMedianTime, resolveData } from './MultiStepFunnel.data';
import { createMultiStepFunnelStyles } from './MultiStepFunnel.styles';
import { createMultiStepFunnelMotion, stageVariants as __stageVariants_default, labelVariants as __labelVariants_default } from './MultiStepFunnel.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface FunnelTooltipData {
  stage: string;
  count: number;
  pctOfTotal: number;
  convRate: number;
  cumulativeConv: number;
  medianTime?: number;
}

function formatTime(hours: number): string {
  if (hours < 1) return `${Math.round(hours * 60)}m`;
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}

export function MultiStepFunnel({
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
    createStyles: createMultiStepFunnelStyles,
    createMotion: createMultiStepFunnelMotion,
    styleOverrides,
    motionOverrides,
  });
  const stageVariants = (motionResult?.stageVariants ?? __stageVariants_default) as typeof __stageVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const { data, maxCount } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, stageColors, gapHeight, label, countLabel, conversionLabel, timeLabel, stage: stageStyle } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<FunnelTooltipData>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;
  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const numStages = data.length;
  // Compute annotation gap responsively: allocate at most 30% of height to gaps
  const maxGapBudget = innerHeight * 0.3;
  const numGaps = numStages - 1;
  const annotationGap = numGaps > 0 ? Math.min(28, Math.floor(maxGapBudget / numGaps)) : 0;
  const totalGapHeight = numGaps * (gapHeight + annotationGap);
  const stageHeight = Math.max(24, (innerHeight - totalGapHeight) / numStages);
  const showMedianTime = annotationGap >= 24;

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {data.map((d, i) => {
            const count = getCount(d);
            const stageName = getStage(d);
            const medianTime = getMedianTime(d);
            const topWidth = i === 0 ? innerWidth : (getCount(data[i - 1]) / maxCount) * innerWidth;
            const bottomWidth = (count / maxCount) * innerWidth;
            const currentWidth = (count / maxCount) * innerWidth;
            const stageY = i * (stageHeight + gapHeight + annotationGap);
            const fill = stageColors[i % stageColors.length];
            const isHovered = hoveredIndex === i;
            const pctOfTotal = Math.round((count / maxCount) * 1000) / 10;
            const convRate = i === 0 ? 100 : Math.round((count / getCount(data[i - 1])) * 1000) / 10;
            const cumulativeConv = Math.round((count / maxCount) * 1000) / 10;

            // Trapezoid: top is wider (previous stage), bottom is narrower (current stage)
            const topX = (innerWidth - topWidth) / 2;
            const bottomX = (innerWidth - bottomWidth) / 2;

            const pathData = [
              `M ${topX} ${stageY}`,
              `L ${topX + topWidth} ${stageY}`,
              `L ${bottomX + bottomWidth} ${stageY + stageHeight}`,
              `L ${bottomX} ${stageY + stageHeight}`,
              'Z',
            ].join(' ');

            return (
              <g key={`stage-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="path"
                  d={pathData}
                  fill={fill}
                  stroke={stageStyle.stroke}
                  strokeWidth={stageStyle.strokeWidth}
                  opacity={isHovered ? 1 : 0.92}
                  variants={stageVariants}
                  custom={i}
                  style={{
                    transformOrigin: `${innerWidth / 2}px ${stageY + stageHeight / 2}px`,
                    cursor: 'pointer',
                  }}
                  onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                    handleMouseMove(e, i, { stage: stageName, count, pctOfTotal, convRate, cumulativeConv, medianTime })
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Labels inside stage */}
                <AnimatedElement animate={animate} element="g" variants={labelVariants} custom={i}>
                  {stageHeight >= 36 ? (
                    <>
                      <text
                        x={innerWidth / 2}
                        y={stageY + stageHeight / 2 - 8}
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
                        y={stageY + stageHeight / 2 + 8}
                        fill={label.fill}
                        fontSize={11}
                        fontFamily={label.fontFamily}
                        textAnchor="middle"
                        dominantBaseline="central"
                        pointerEvents="none"
                        opacity={0.9}
                      >
                        {count.toLocaleString()}
                      </text>
                    </>
                  ) : (
                    <text
                      x={innerWidth / 2}
                      y={stageY + stageHeight / 2}
                      fill={label.fill}
                      fontSize={11}
                      fontFamily={label.fontFamily}
                      fontWeight={label.fontWeight}
                      textAnchor="middle"
                      dominantBaseline="central"
                      pointerEvents="none"
                    >
                      {stageName} · {count.toLocaleString()}
                    </text>
                  )}
                </AnimatedElement>

                {/* Conversion annotation between stages */}
                {i > 0 && annotationGap >= 14 && (
                  <g>
                    <text
                      x={innerWidth / 2}
                      y={stageY - (gapHeight + annotationGap) / 2}
                      fill={conversionLabel.fill}
                      fontSize={conversionLabel.fontSize}
                      fontFamily={conversionLabel.fontFamily}
                      textAnchor="middle"
                      dominantBaseline="central"
                      pointerEvents="none"
                    >
                      {showMedianTime && medianTime != null && medianTime > 0
                        ? `↓ ${convRate}% · ${formatTime(medianTime)}`
                        : `↓ ${convRate}%`}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'pixel',
              innerWidth,
              innerHeight,
              resolveX: (v) => (typeof v === 'number' ? v * innerWidth : null),
              resolveY: (v) => (typeof v === 'number' ? v * innerHeight : null),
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
        </Group>
      </svg>

      <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
        {(td) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{td.stage}</div>
            <div>Users: {td.count.toLocaleString()}</div>
            <div>% of Total: {td.pctOfTotal}%</div>
            {td.convRate < 100 && <div>Step Conversion: {td.convRate}%</div>}
            <div>Cumulative: {td.cumulativeConv}%</div>
            {td.medianTime != null && td.medianTime > 0 && (
              <div style={{ color: tokens.colors.series.amber }}>
                Median Time: {formatTime(td.medianTime)}
              </div>
            )}
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
