import React from 'react';
import { scaleBand, scaleSqrt } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, MatrixFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { attractivenessLevels, strengthLevels, resolveData } from './McKinseyMatrix.data';
import type { McKinseyDatum, Attractiveness, Strength } from './McKinseyMatrix.data';
import { createMckinseyStyles, zoneMap, getZoneColors, zoneFillOpacity } from './McKinseyMatrix.styles';
import type { ZoneType } from './McKinseyMatrix.styles';
import { createMcKinseyMatrixMotion, cellVariants as __cellVariants_default, bubbleVariants as __bubbleVariants_default } from './McKinseyMatrix.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface McKinseyTooltipData {
  unit: string;
  attractiveness: Attractiveness;
  strength: Strength;
  revenue: number;
  zone: ZoneType;
}

const zoneLabels: Record<ZoneType, string> = {
  invest: 'Invest / Grow',
  hold: 'Hold / Selectivity',
  harvest: 'Harvest / Divest',
};

export function McKinseyMatrix({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createMckinseyStyles,
    createMotion: createMcKinseyMatrixMotion,
    styleOverrides,
    motionOverrides,
  });
  const themedZoneColors = React.useMemo(() => getZoneColors(tokens), [tokens]);

  const cellVariants = (motionResult?.cellVariants ?? __cellVariants_default) as typeof __cellVariants_default;
  const bubbleVariants = (motionResult?.bubbleVariants ?? __bubbleVariants_default) as typeof __bubbleVariants_default;

  const { mckinseyData: __data, maxRevenue } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, cell, bubble, cellLabel, unitLabel, axisLabel, tickLabel, legend } =
    mergedStyles;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<McKinseyTooltipData>();

  const legendHeight = 36;
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom - legendHeight;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // X-axis: Competitive Strength (Strong -> Weak, left to right)
  const xScale = scaleBand<string>({
    domain: strengthLevels,
    range: [0, innerWidth],
    padding: 0.05,
  });

  // Y-axis: Industry Attractiveness (High -> Low, top to bottom)
  const yScale = scaleBand<string>({
    domain: attractivenessLevels,
    range: [0, innerHeight],
    padding: 0.05,
  });

  // Revenue bubble radius
  const radiusScale = scaleSqrt<number>({
    domain: [0, maxRevenue],
    range: [bubble.minRadius, bubble.maxRadius],
  });

  const cellWidth = xScale.bandwidth();
  const cellHeight = yScale.bandwidth();

  // Build the 9 grid cells
  const gridCells: {
    attractiveness: Attractiveness;
    strength: Strength;
    zone: ZoneType;
    row: number;
    col: number;
  }[] = [];
  attractivenessLevels.forEach((att, row) => {
    strengthLevels.forEach((str, col) => {
      const key = `${att}-${str}` as `${Attractiveness}-${Strength}`;
      gridCells.push({ attractiveness: att, strength: str, zone: zoneMap[key], row, col });
    });
  });

  // Legend items
  const legendItems: { zone: ZoneType; label: string }[] = [
    { zone: 'invest', label: 'Invest / Grow' },
    { zone: 'hold', label: 'Hold / Selectivity' },
    { zone: 'harvest', label: 'Harvest / Divest' },
  ];

  return (
    <div style={{ position: 'relative' }}>
      <MatrixFrame
        width={width}
        height={height}
        margin={{ ...margin, bottom: margin.bottom + legendHeight }}
        rowScale={yScale}
        colScale={xScale}
        colTitle="Competitive Strength"
        rowTitle="Industry Attractiveness"
        colTitleOffset={34}
        rowTitleOffset={-margin.left + 14}
        labelStyle={{
          fill: tickLabel.fill,
          fontSize: tickLabel.fontSize,
          fontFamily: tickLabel.fontFamily,
          fontWeight: tickLabel.fontWeight,
        }}
        titleStyle={{
          fill: axisLabel.fill,
          fontSize: axisLabel.fontSize,
          fontFamily: axisLabel.fontFamily,
          fontWeight: axisLabel.fontWeight,
        }}
      >
        {/* Grid cells */}
        {gridCells.map((gc, i) => {
          const cx = xScale(gc.strength) ?? 0;
          const cy = yScale(gc.attractiveness) ?? 0;
          const zoneColor = themedZoneColors[gc.zone];

          return (
            <AnimatedElement
              key={`cell-${uid}-${gc.row}-${gc.col}`}
              animate={animate}
              element="rect"
              x={cx}
              y={cy}
              width={cellWidth}
              height={cellHeight}
              rx={cell.radius}
              fill={zoneColor}
              fillOpacity={zoneFillOpacity}
              stroke={cell.strokeColor}
              strokeWidth={cell.strokeWidth}
              variants={cellVariants}
              custom={gc.row * 3 + gc.col}
            />
          );
        })}

        {/* Zone label in each cell */}
        {gridCells.map((gc) => {
          const cx = (xScale(gc.strength) ?? 0) + cellWidth / 2;
          const cy = (yScale(gc.attractiveness) ?? 0) + cellHeight - 10;

          return (
            <text
              key={`cLabel-${uid}-${gc.row}-${gc.col}`}
              x={cx}
              y={cy}
              textAnchor="middle"
              fontSize={cellLabel.fontSize}
              fontFamily={cellLabel.fontFamily}
              fill={cellLabel.fill}
              fontWeight={cellLabel.fontWeight}
              style={{ pointerEvents: 'none' }}
            >
              {zoneLabels[gc.zone]}
            </text>
          );
        })}

        {/* Bubbles for each business unit */}
        {__data.map((d, i) => {
          const cx = (xScale(d.strength) ?? 0) + cellWidth / 2;
          const cy = (yScale(d.attractiveness) ?? 0) + cellHeight / 2;
          const r = radiusScale(d.revenue) ?? bubble.minRadius;
          const zoneKey = `${d.attractiveness}-${d.strength}` as `${Attractiveness}-${Strength}`;
          const fillColor = themedZoneColors[zoneMap[zoneKey]];

          return (
            <g key={`bubble-${uid}-${i}`}>
              <AnimatedElement
                animate={animate}
                element="circle"
                cx={cx}
                cy={cy}
                r={r}
                fill={fillColor}
                fillOpacity={bubble.fillOpacity}
                stroke={bubble.stroke}
                strokeWidth={bubble.strokeWidth}
                variants={bubbleVariants}
                custom={i}
                style={{ cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGCircleElement>) => {
                  const zoneKey2 = `${d.attractiveness}-${d.strength}` as `${Attractiveness}-${Strength}`;
                  handleMouseMove(e, i, {
                    unit: d.unit,
                    attractiveness: d.attractiveness,
                    strength: d.strength,
                    revenue: d.revenue,
                    zone: zoneMap[zoneKey2],
                  });
                }}
                onMouseLeave={handleMouseLeave}
              />

              {/* Unit name label */}
              <text
                x={cx}
                y={cy}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={unitLabel.fontSize}
                fontFamily={unitLabel.fontFamily}
                fill={unitLabel.fill}
                fontWeight={unitLabel.fontWeight}
                style={{ pointerEvents: 'none' }}
              >
                {d.unit}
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
              if (typeof v === 'string') {
                const bandX = xScale(v);
                return bandX != null ? bandX + cellWidth / 2 : null;
              }
              return null;
            },
            resolveY: (v) => {
              if (typeof v === 'string') {
                const bandY = yScale(v);
                return bandY != null ? bandY + cellHeight / 2 : null;
              }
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
      </MatrixFrame>

      {/* Legend at the bottom — rendered as a separate SVG layer */}
      <svg width={width} height={0} style={{ position: 'absolute', top: 0, left: 0, overflow: 'visible', pointerEvents: 'none' }}>
        <Group left={margin.left} top={height - margin.bottom - legendHeight + 8}>
          {legendItems.map((item, i) => {
            const xOff = i * (legend.gap + 100);
            return (
              <g key={`legend-${uid}-${item.zone}`}>
                <rect
                  x={xOff}
                  y={0}
                  width={legend.dotSize}
                  height={legend.dotSize}
                  rx={2}
                  fill={themedZoneColors[item.zone]}
                  fillOpacity={0.6}
                />
                <text
                  x={xOff + legend.dotSize + 6}
                  y={legend.dotSize / 2}
                  dominantBaseline="central"
                  fontSize={legend.fontSize}
                  fontFamily={legend.fontFamily}
                  fill={legend.textColor}
                >
                  {item.label}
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.unit}</div>
            <div><strong>Attractiveness:</strong> {data.attractiveness}</div>
            <div><strong>Strength:</strong> {data.strength}</div>
            <div><strong>Revenue:</strong> ${data.revenue}M</div>
            <div style={{ marginTop: 4, color: themedZoneColors[data.zone], fontWeight: 500 }}>
              {zoneLabels[data.zone]}
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
