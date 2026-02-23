import React from 'react';
import { Group } from '@visx/group';
import { resolveData } from './AnsoffMatrix.data';
import { createAnsoffStyles } from './AnsoffMatrix.styles';
import { createAnsoffMatrixMotion, cellVariants as __cellVariants_default, contentVariants as __contentVariants_default } from './AnsoffMatrix.motion';
import type { AnsoffEntry } from './AnsoffMatrix.data';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';

const COL_LABELS = ['Existing Products', 'New Products'];
const ROW_LABELS = ['Existing Markets', 'New Markets'];

interface AnsoffTooltipData {
  strategy: string;
  description: string;
  riskLabel: string;
  risk: number;
}

export function AnsoffMatrix({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createAnsoffStyles,
    createMotion: createAnsoffMatrixMotion,
    styleOverrides,
    motionOverrides,
  });

  const { ansoffData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const cellVariants = (motionResult?.cellVariants ?? __cellVariants_default) as import('framer-motion').Variants;
  const contentVariants = (motionResult?.contentVariants ?? __contentVariants_default) as import('framer-motion').Variants;

  const {
    margin,
    riskColors,
    cellFillOpacity,
    cellRadius,
    gap,
    header,
    description,
    axisLabel,
    badge,
  } = mergedStyles;

  const { handleMouseMove, handleMouseLeave, tooltipProps } = useChartTooltip<AnsoffTooltipData, number>();

  // Layout calculations
  const axisLabelWidth = 60;
  const axisLabelHeight = 28;
  const innerWidth = width - margin.left - margin.right - axisLabelWidth;
  const innerHeight = height - margin.top - margin.bottom - axisLabelHeight;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const cellWidth = (innerWidth - gap) / 2;
  const cellHeight = (innerHeight - gap) / 2;

  if (cellWidth <= 0 || cellHeight <= 0) return null;

  const gridLeft = margin.left + axisLabelWidth;
  const gridTop = margin.top + axisLabelHeight;

  const getCellX = (col: 0 | 1) => col * (cellWidth + gap);
  const getCellY = (row: 0 | 1) => row * (cellHeight + gap);

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={gridLeft} top={gridTop}>
          {/* Column axis labels (top) */}
          {COL_LABELS.map((label, ci) => {
            const cx = getCellX(ci as 0 | 1) + cellWidth / 2;
            return (
              <text
                key={`col-label-${uid}-${ci}`}
                x={cx}
                y={-10}
                textAnchor="middle"
                dominantBaseline="auto"
                fill={axisLabel.fill}
                fontSize={axisLabel.fontSize}
                fontFamily={axisLabel.fontFamily}
                fontWeight={axisLabel.fontWeight}
              >
                {label}
              </text>
            );
          })}

          {/* Row axis labels (left) */}
          {ROW_LABELS.map((label, ri) => {
            const cy = getCellY(ri as 0 | 1) + cellHeight / 2;
            return (
              <text
                key={`row-label-${uid}-${ri}`}
                x={-12}
                y={cy}
                textAnchor="end"
                dominantBaseline="central"
                fill={axisLabel.fill}
                fontSize={axisLabel.fontSize}
                fontFamily={axisLabel.fontFamily}
                fontWeight={axisLabel.fontWeight}
              >
                {label}
              </text>
            );
          })}

          {/* Matrix cells */}
          {__data.map((entry: AnsoffEntry, i: number) => {
            const cx = getCellX(entry.col);
            const cy = getCellY(entry.row);
            const centerX = cx + cellWidth / 2;
            const centerY = cy + cellHeight / 2;
            const color = riskColors[entry.risk] ?? tokens.colors.textMuted;

            // Badge dimensions
            const badgeWidth = entry.riskLabel.length * 5.5 + badge.paddingX * 2;
            const badgeX = centerX - badgeWidth / 2;
            const badgeY = centerY + 20;

            const tooltipData: AnsoffTooltipData = {
              strategy: entry.strategy,
              description: entry.description,
              riskLabel: entry.riskLabel,
              risk: entry.risk,
            };

            return (
              <Group key={`cell-${uid}-${i}`}>
                {/* Cell background */}
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={cx}
                  y={cy}
                  width={cellWidth}
                  height={cellHeight}
                  rx={cellRadius}
                  fill={color}
                  fillOpacity={cellFillOpacity}
                  stroke={color}
                  strokeWidth={1.5}
                  strokeOpacity={0.25}
                  variants={cellVariants}
                  custom={i}
                  style={{
                    transformOrigin: `${centerX}px ${centerY}px`,
                    cursor: 'pointer',
                  }}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, tooltipData)
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Cell content: strategy name */}
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={centerX}
                  y={centerY - 12}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={header.fill}
                  fontSize={header.fontSize}
                  fontFamily={header.fontFamily}
                  fontWeight={header.fontWeight}
                  pointerEvents="none"
                  variants={contentVariants}
                  custom={i}
                >
                  {entry.strategy}
                </AnimatedElement>

                {/* Cell content: description */}
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={centerX}
                  y={centerY + 6}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={description.fill}
                  fontSize={description.fontSize}
                  fontFamily={description.fontFamily}
                  fontWeight={description.fontWeight}
                  pointerEvents="none"
                  variants={contentVariants}
                  custom={i}
                >
                  {entry.description}
                </AnimatedElement>

                {/* Risk badge */}
                <AnimatedElement
                  animate={animate}
                  element="g"
                  variants={contentVariants}
                  custom={i}
                >
                  <rect
                    x={badgeX}
                    y={badgeY}
                    width={badgeWidth}
                    height={badge.height}
                    rx={badge.radius}
                    fill={color}
                    fillOpacity={0.15}
                  />
                  <text
                    x={centerX}
                    y={badgeY + badge.height / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={color}
                    fontSize={badge.fontSize}
                    fontFamily={badge.fontFamily}
                    fontWeight={badge.fontWeight}
                    pointerEvents="none"
                  >
                    {entry.riskLabel} Risk
                  </text>
                </AnimatedElement>
              </Group>
            );
          })}
        </Group>

        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'pixel',
            innerWidth,
            innerHeight,
            resolveX: (v) => typeof v === 'number' ? v * innerWidth : null,
            resolveY: (v) => v * innerHeight,
          };
          return (
            <g transform={`translate(${gridLeft}, ${gridTop})`}>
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
      </svg>

      <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
        {(data) => (
          <>
            <div><strong>{data.strategy}</strong></div>
            <div style={{ fontSize: 12, color: tokens.colors.textSecondary, marginTop: 2 }}>{data.description}</div>
            <div style={{ marginTop: 4 }}>
              <strong>Risk:</strong>{' '}
              <span style={{ color: riskColors[data.risk] ?? tokens.colors.textMuted }}>
                {data.riskLabel} ({data.risk}/4)
              </span>
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
