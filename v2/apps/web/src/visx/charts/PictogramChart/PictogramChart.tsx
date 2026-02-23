import React from 'react';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { getPercentage, resolveData } from './PictogramChart.data';
import { createPictogramStyles } from './PictogramChart.styles';
import { createPictogramChartMotion, iconVariants as __iconVariants_default } from './PictogramChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface PictogramTooltipData {
  label: string;
  count: number;
  total: number;
  percentage: number;
}

export function PictogramChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createPictogramStyles,
    createMotion: createPictogramChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const iconVariants = (motionResult?.iconVariants ?? __iconVariants_default) as typeof __iconVariants_default;
  const { pictogramData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, activeColor, inactiveColor, rowLabel, percentageLabel } = mergedStyles;

  const { handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<PictogramTooltipData>();

  const labelColumnWidth = 130;
  const percentColumnWidth = 44;
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const rowCount = __data.length;
  const iconsPerRow = __data[0].total;

  // Available space for the icon grid (between labels and percentage)
  const iconAreaWidth = innerWidth - labelColumnWidth - percentColumnWidth;
  const iconAreaHeight = innerHeight;

  // Compute icon dimensions to fit the available space
  const iconGapX = 2;
  const iconGapY = 4;
  const iconW = Math.min(
    (iconAreaWidth - iconGapX * (iconsPerRow - 1)) / iconsPerRow,
    mergedStyles.iconBaseWidth * 2,
  );
  const rowSpacing = iconAreaHeight / rowCount;
  const iconH = Math.min(rowSpacing - iconGapY, mergedStyles.iconBaseHeight * 2);
  const iconScale = Math.min(iconW / mergedStyles.iconBaseWidth, iconH / mergedStyles.iconBaseHeight);
  const scaledW = mergedStyles.iconBaseWidth * iconScale;
  const scaledH = mergedStyles.iconBaseHeight * iconScale;

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {__data.map((datum, rowIndex) => {
            const rowY = rowIndex * rowSpacing + rowSpacing / 2;
            const pct = getPercentage(datum);

            return (
              <g
                key={`row-${uid}-${rowIndex}`}
                onMouseMove={(e: React.MouseEvent<SVGGElement>) =>
                  handleMouseMove(e, rowIndex, {
                    label: datum.label,
                    count: datum.count,
                    total: datum.total,
                    percentage: pct,
                  })
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: 'pointer' }}
              >
                {/* Row label */}
                <text
                  x={0}
                  y={rowY}
                  textAnchor="start"
                  dominantBaseline="middle"
                  fill={rowLabel.fill}
                  fontSize={rowLabel.fontSize}
                  fontFamily={rowLabel.fontFamily}
                  fontWeight={rowLabel.fontWeight}
                >
                  {datum.label}
                </text>

                {/* Person icons */}
                {Array.from({ length: iconsPerRow }).map((_, iconIndex) => {
                  const isActive = iconIndex < datum.count;
                  const fill = isActive ? activeColor : inactiveColor;
                  const iconX =
                    labelColumnWidth + iconIndex * (scaledW + iconGapX);
                  const iconY = rowY - scaledH / 2;

                  // Stagger index: active icons in the row first, then inactive
                  const staggerIndex = isActive
                    ? rowIndex * iconsPerRow + iconIndex
                    : rowIndex * iconsPerRow + datum.total + iconIndex;

                  const headRadius = scaledW * 0.35;
                  const bodyWidth = scaledW * 0.6;
                  const bodyHeight = scaledH * 0.5;
                  const bodyRx = scaledW * 0.15;
                  const headCx = iconX + scaledW / 2;
                  const headCy = iconY + headRadius + scaledH * 0.05;
                  const bodyX = iconX + (scaledW - bodyWidth) / 2;
                  const bodyY = headCy + headRadius + scaledH * 0.06;

                  return (
                    <AnimatedElement
                      key={`icon-${uid}-${rowIndex}-${iconIndex}`}
                      animate={animate}
                      element="g"
                      variants={iconVariants}
                      custom={staggerIndex}
                      style={{
                        transformOrigin: `${iconX + scaledW / 2}px ${iconY + scaledH / 2}px`,
                      }}
                    >
                      <circle cx={headCx} cy={headCy} r={headRadius} fill={fill} />
                      <rect
                        x={bodyX}
                        y={bodyY}
                        width={bodyWidth}
                        height={bodyHeight}
                        rx={bodyRx}
                        fill={fill}
                      />
                    </AnimatedElement>
                  );
                })}

                {/* Percentage label */}
                <text
                  x={innerWidth}
                  y={rowY}
                  textAnchor="end"
                  dominantBaseline="middle"
                  fill={percentageLabel.fill}
                  fontSize={percentageLabel.fontSize}
                  fontFamily={percentageLabel.fontFamily}
                  fontWeight={percentageLabel.fontWeight}
                >
                  {pct}%
                </text>
              </g>
            );
          })}
          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                if (typeof v === 'number') return (v / 100) * innerWidth;
                return null;
              },
              resolveY: (v) => {
                if (typeof v === 'number') return (v / 100) * innerHeight;
                return null;
              },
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
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
            <div>
              {data.count} / {data.total} ({data.percentage}%)
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
