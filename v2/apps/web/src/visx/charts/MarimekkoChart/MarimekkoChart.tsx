import React from 'react';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import {
  segmentKeys,
  segmentLabels,
  type SegmentKey,
  type ComputedColumn,
  resolveData,
} from './MarimekkoChart.data';
import { createMarimekkoStyles } from './MarimekkoChart.styles';
import { createMarimekkoChartMotion, rectVariants as __rectVariants_default } from './MarimekkoChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface MarimekkoTooltipData {
  region: string;
  segmentLabel: string;
  value: number;
  regionTotal: number;
  percentOfRegion: number;
  percentOfTotal: number;
}

export function MarimekkoChart({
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
    createStyles: createMarimekkoStyles,
    createMotion: createMarimekkoChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const rectVariants = (motionResult?.rectVariants ?? __rectVariants_default) as typeof __rectVariants_default;
  const { computedColumns: __data, grandTotal: __grandTotal } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, cell, series, regionLabel, cellLabel, legend } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<MarimekkoTooltipData, string>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Stagger index counter across all rects
  let staggerIndex = 0;

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {/* Legend */}
          <Group top={-16} left={innerWidth - 300}>
            {segmentKeys.map((key, i) => {
              const x = i * (legend.itemSpacing + 60);
              return (
                <g key={`legend-${uid}-${key}`}>
                  <rect
                    x={x}
                    y={0}
                    width={legend.dotSize}
                    height={legend.dotSize}
                    fill={series[key]}
                    rx={1}
                  />
                  <text
                    x={x + legend.dotSize + 4}
                    y={legend.dotSize / 2}
                    fill={axis.tickLabelColor}
                    fontSize={legend.fontSize}
                    fontFamily={legend.fontFamily}
                    dy="0.32em"
                  >
                    {segmentLabels[key]}
                  </text>
                </g>
              );
            })}
          </Group>

          {/* Marimekko cells */}
          {__data.map((column) => {
            const colX = column.x0 * innerWidth;
            const colWidth = column.widthFraction * innerWidth;

            return (
              <g key={`col-${uid}-${column.region}`}>
                {column.stackedSegments.map((seg) => {
                  const segY = (1 - seg.y1) * innerHeight;
                  const segHeight = seg.fraction * innerHeight;
                  const fillColor = series[seg.label] ?? tokens.colors.textMuted;
                  const cellKey = `${column.region}::${seg.label}`;
                  const isHovered = hoveredKey === cellKey;
                  const currentIndex = staggerIndex++;

                  // Show label if cell is large enough
                  const showLabel = colWidth > 40 && segHeight > 24;

                  return (
                    <g key={`seg-${uid}-${column.region}-${seg.label}`}>
                      <AnimatedElement
                        animate={animate}
                        element="rect"
                        x={colX}
                        y={segY}
                        width={Math.max(0, colWidth)}
                        height={Math.max(0, segHeight)}
                        fill={fillColor}
                        stroke={cell.stroke}
                        strokeWidth={cell.strokeWidth}
                        opacity={isHovered ? 1 : 0.9}
                        variants={rectVariants}
                        custom={currentIndex}
                        style={{ cursor: 'pointer' }}
                        onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                          handleMouseMove(e, cellKey, {
                            region: column.region,
                            segmentLabel: segmentLabels[seg.label as SegmentKey] ?? seg.label,
                            value: seg.value,
                            regionTotal: column.datum.total,
                            percentOfRegion: (seg.value / column.datum.total) * 100,
                            percentOfTotal: __grandTotal > 0 ? (seg.value / __grandTotal) * 100 : 0,
                          })
                        }
                        onMouseLeave={handleMouseLeave}
                      />
                      {/* Cell label */}
                      {showLabel && (
                        <text
                          x={colX + colWidth / 2}
                          y={segY + segHeight / 2}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill={cellLabel.fill}
                          fontSize={cellLabel.fontSize}
                          fontFamily={cellLabel.fontFamily}
                          fontWeight={cellLabel.fontWeight}
                          pointerEvents="none"
                        >
                          {`${(seg.fraction * 100).toFixed(0)}%`}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Region label below column */}
                <text
                  x={colX + colWidth / 2}
                  y={innerHeight + 16}
                  textAnchor="middle"
                  dominantBaseline="hanging"
                  fill={regionLabel.fill}
                  fontSize={regionLabel.fontSize}
                  fontFamily={regionLabel.fontFamily}
                  fontWeight={regionLabel.fontWeight}
                >
                  {column.region}
                </text>

                {/* Region total below name */}
                <text
                  x={colX + colWidth / 2}
                  y={innerHeight + 30}
                  textAnchor="middle"
                  dominantBaseline="hanging"
                  fill={axis.tickLabelColor}
                  fontSize={10}
                  fontFamily={regionLabel.fontFamily}
                >
                  {`$${column.datum.total}B`}
                </text>
              </g>
            );
          })}

          {/* X-axis baseline */}
          <line
            x1={0}
            y1={innerHeight}
            x2={innerWidth}
            y2={innerHeight}
            stroke={axis.baselineStroke}
            strokeWidth={axis.baselineWidth}
          />

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                // Marimekko uses proportional columns — resolve region name to column center
                if (typeof v === 'string') {
                  const col = __data.find(c => c.region === v);
                  if (col) return (col.x0 + col.widthFraction / 2) * innerWidth;
                }
                // Numeric: treat as fraction 0-1
                if (typeof v === 'number') return v * innerWidth;
                return null;
              },
              resolveY: (v) => {
                if (typeof v === 'number') return (1 - v) * innerHeight;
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              {data.region}
            </div>
            <div>
              <strong>{data.segmentLabel}:</strong> ${data.value}B
            </div>
            <div style={{ color: tokens.colors.textSecondary, fontSize: 11 }}>
              {data.percentOfRegion.toFixed(1)}% of region
            </div>
            <div style={{ color: tokens.colors.textSecondary, fontSize: 11 }}>
              {data.percentOfTotal.toFixed(1)}% of total market
            </div>
            <div
              style={{
                marginTop: 4,
                paddingTop: 4,
                borderTop: `1px solid ${tokens.colors.border}`,
                fontWeight: 600,
              }}
            >
              Region total: ${data.regionTotal}B
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
