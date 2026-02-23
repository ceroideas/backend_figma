import React from 'react';
import { Group } from '@visx/group';
import { scaleQuantize } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData } from './CartogramChart.data';
import { createCartogramStyles } from './CartogramChart.styles';
import { createCartogramChartMotion, hexVariants as __hexVariants_default } from './CartogramChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface CartogramTooltipData {
  name: string;
  abbr: string;
  value: number;
}

/**
 * Compute the six vertices of a flat-topped regular hexagon.
 * Flat-topped means the top edge is horizontal.
 */
function hexPoints(cx: number, cy: number, r: number): string {
  const points: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i);
    const px = cx + r * Math.cos(angle);
    const py = cy + r * Math.sin(angle);
    points.push(`${px},${py}`);
  }
  return points.join(' ');
}

export function CartogramChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createCartogramStyles,
    createMotion: createCartogramChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const hexVariants = (motionResult?.hexVariants ?? __hexVariants_default) as typeof __hexVariants_default;
  const { cartogramData: __data, valueDomain, maxRow, maxCol } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, colorRange, hexStroke, hexStrokeWidth, labelBreakpoint, labelDark, labelLight, legendLabel } = mergedStyles;
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<CartogramTooltipData, string>();

  const legendHeight = 44;
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom - legendHeight;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // For flat-topped hexagons:
  //   horizontal spacing = 1.5 * hexWidth = 1.5 * (2 * r) = 3 * r
  //   vertical spacing = sqrt(3) * r
  //   odd rows are offset by 0.5 * hexWidth = r
  //
  // Total width  needed = 3 * r * maxCol + 2 * r
  // Total height needed = sqrt(3) * r * maxRow + sqrt(3) * r
  const numCols = maxCol + 1;
  const numRows = maxRow + 1;

  const rFromWidth = innerWidth / (1.5 * (numCols - 1) + 2);
  const rFromHeight = innerHeight / (Math.sqrt(3) * numRows);
  const r = Math.min(rFromWidth, rFromHeight);

  // Hex geometry
  const hexWidth = 2 * r;                // width of flat-topped hex
  const hexHeight = Math.sqrt(3) * r;    // height of flat-topped hex
  const colSpacing = 1.5 * r;            // horizontal centre-to-centre
  const rowSpacing = hexHeight;           // vertical centre-to-centre

  // Centre the grid within the available area
  const gridWidth = colSpacing * (numCols - 1) + hexWidth;
  const gridHeight = rowSpacing * (numRows - 1) + hexHeight;
  const offsetX = margin.left + (innerWidth - gridWidth) / 2 + r;
  const offsetY = margin.top + (innerHeight - gridHeight) / 2 + hexHeight / 2;

  // Sequential colour scale
  const colorScale = scaleQuantize<string>({
    domain: valueDomain,
    range: colorRange,
  });

  // Determine if a colour is dark enough to need light text.
  // Use the index in colorRange: first `labelBreakpoint` entries are "light" bg -> dark text.
  const useLightLabel = (value: number): boolean => {
    const color = colorScale(value) as string;
    const idx = colorRange.indexOf(color);
    return idx >= labelBreakpoint;
  };

  // Legend bar dimensions
  const legendBarWidth = Math.min(innerWidth, 200);
  const legendBarHeight = 10;
  const legendX = margin.left + (innerWidth - legendBarWidth) / 2;
  const legendY = height - legendHeight + 8;
  const stepWidth = legendBarWidth / colorRange.length;

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={offsetX} top={offsetY}>
          {__data.map((d) => {
            const cx = d.col * colSpacing;
            // Offset odd rows by half the horizontal spacing for hex grid pattern
            const cy = d.row * rowSpacing + (d.col % 2 !== 0 ? rowSpacing / 2 : 0);
            const fill = colorScale(d.value) as string;
            const staggerIndex = d.row * (maxCol + 1) + d.col;
            const labelStyle = useLightLabel(d.value) ? labelLight : labelDark;
            const points = hexPoints(cx, cy, r);

            return (
              <g key={`hex-${uid}-${d.abbr}`}>
                <AnimatedElement
                  animate={animate}
                  element="polygon"
                  points={points}
                  fill={fill}
                  stroke={hexStroke}
                  strokeWidth={hexStrokeWidth}
                  variants={hexVariants}
                  custom={staggerIndex}
                  style={{
                    cursor: 'pointer',
                    transformOrigin: `${cx}px ${cy}px`,
                  }}
                  onMouseMove={(e: React.MouseEvent<SVGPolygonElement>) =>
                    handleMouseMove(e, d.abbr, { name: d.name, abbr: d.abbr, value: d.value })
                  }
                  onMouseLeave={handleMouseLeave}
                />
                <text
                  x={cx}
                  y={cy}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={labelStyle.fill}
                  fontSize={labelStyle.fontSize}
                  fontFamily={labelStyle.fontFamily}
                  fontWeight={labelStyle.fontWeight}
                  pointerEvents="none"
                >
                  {d.abbr}
                </text>
              </g>
            );
          })}
          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth: gridWidth,
              innerHeight: gridHeight,
              resolveX: (v) => {
                if (typeof v === 'number') return v;
                // Try to find state by abbreviation and return its pixel x
                const state = __data.find(d => d.abbr === v || d.name === v);
                if (state) return state.col * colSpacing;
                return null;
              },
              resolveY: (v) => {
                if (typeof v === 'number') return v;
                const state = __data.find(d => d.abbr === v || d.name === v);
                if (state) return state.row * rowSpacing + (state.col % 2 !== 0 ? rowSpacing / 2 : 0);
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

        {/* Colour scale legend */}
        <Group>
          {colorRange.map((color: string, i: number) => (
            <rect
              key={`legend-step-${uid}-${i}`}
              x={legendX + i * stepWidth}
              y={legendY}
              width={stepWidth}
              height={legendBarHeight}
              rx={i === 0 ? 4 : i === colorRange.length - 1 ? 4 : 0}
              fill={color}
            />
          ))}
          <text
            x={legendX}
            y={legendY + legendBarHeight + 14}
            textAnchor="start"
            fill={legendLabel.fill}
            fontSize={legendLabel.fontSize}
            fontFamily={legendLabel.fontFamily}
          >
            {valueDomain[0]}%
          </text>
          <text
            x={legendX + legendBarWidth}
            y={legendY + legendBarHeight + 14}
            textAnchor="end"
            fill={legendLabel.fill}
            fontSize={legendLabel.fontSize}
            fontFamily={legendLabel.fontFamily}
          >
            {valueDomain[1]}%
          </text>
        </Group>
      </svg>

      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.name}</div>
            <div><strong>{data.abbr}</strong></div>
            <div>Unemployment: {data.value}%</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
