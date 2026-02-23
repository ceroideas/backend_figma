import React, { useMemo } from 'react';
import { scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { getId, getX, getY, getCategory, getValue, resolveData } from './VoronoiChart.data';
import type { VoronoiDatum } from './VoronoiChart.data';
import { createVoronoiStyles } from './VoronoiChart.styles';
import { createVoronoiChartMotion, cellVariants as __cellVariants_default, dotVariants as __dotVariants_default } from './VoronoiChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

/* ------------------------------------------------------------------ */
/*  Voronoi Geometry: half-plane intersection                         */
/* ------------------------------------------------------------------ */

interface Point {
  x: number;
  y: number;
}

/**
 * Clip a convex polygon to the half-plane closer to point `a` than `b`.
 * The half-plane boundary is the perpendicular bisector of segment ab.
 * Uses Sutherland-Hodgman single-edge clipping.
 */
function clipPolygonToHalfPlane(
  polygon: Point[],
  a: Point,
  b: Point,
): Point[] {
  if (polygon.length === 0) return polygon;

  // Perpendicular bisector: midpoint M and normal N pointing toward a
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const nx = a.x - b.x;
  const ny = a.y - b.y;

  // d(P) = dot(P - M, N); positive => closer to a
  const dist = (p: Point) => (p.x - mx) * nx + (p.y - my) * ny;

  const result: Point[] = [];
  const len = polygon.length;

  for (let i = 0; i < len; i++) {
    const current = polygon[i];
    const next = polygon[(i + 1) % len];
    const dc = dist(current);
    const dn = dist(next);

    if (dc >= 0) result.push(current);

    // Edge crosses boundary
    if ((dc >= 0 && dn < 0) || (dc < 0 && dn >= 0)) {
      const t = dc / (dc - dn);
      result.push({
        x: current.x + t * (next.x - current.x),
        y: current.y + t * (next.y - current.y),
      });
    }
  }

  return result;
}

/**
 * Compute the Voronoi cell for point at `index` among `points`,
 * clipped to the given bounding rectangle.
 */
function computeVoronoiCell(
  index: number,
  points: Point[],
  bounds: { x: number; y: number; w: number; h: number },
): Point[] {
  // Start with bounding rectangle as initial polygon
  let cell: Point[] = [
    { x: bounds.x, y: bounds.y },
    { x: bounds.x + bounds.w, y: bounds.y },
    { x: bounds.x + bounds.w, y: bounds.y + bounds.h },
    { x: bounds.x, y: bounds.y + bounds.h },
  ];

  const a = points[index];

  for (let j = 0; j < points.length; j++) {
    if (j === index) continue;
    cell = clipPolygonToHalfPlane(cell, a, points[j]);
    if (cell.length === 0) break;
  }

  return cell;
}

/** Convert polygon vertices to an SVG path d string. */
function polygonToPath(polygon: Point[]): string {
  if (polygon.length === 0) return '';
  return (
    polygon.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') +
    ' Z'
  );
}

/* ------------------------------------------------------------------ */
/*  Tooltip data                                                      */
/* ------------------------------------------------------------------ */

interface VoronoiTooltipData {
  id: string;
  x: number;
  y: number;
  category: string;
  value: number;
}

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */

export function VoronoiChart({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createVoronoiStyles,
    createMotion: createVoronoiChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const cellVariants = (motionResult?.cellVariants ?? __cellVariants_default) as typeof __cellVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const { voronoiData: __data, categories } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, categories: defaultCatStyles, cell, dot } = mergedStyles;

  // Series toggle for multi-category Voronoi
  const { isVisible, toggleSeries } = useSeriesToggle(categories);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });

  // Build category styles: use static styles for known categories, generate for dynamic ones
  const SERIES_COLORS = [
    tokens.colors.series.blue, tokens.colors.series.teal, tokens.colors.series.emerald,
    tokens.colors.series.amber, tokens.colors.series.cyan, tokens.colors.series.red,
    tokens.colors.series.violet, tokens.colors.series.orange, tokens.colors.series.pink,
    tokens.colors.series.green,
  ];
  const catStyles = useMemo(() => {
    const styles: Record<string, { color: string; label: string }> = { ...defaultCatStyles };
    let colorIdx = Object.keys(defaultCatStyles).length;
    for (const cat of categories) {
      if (!styles[cat]) {
        styles[cat] = { color: SERIES_COLORS[colorIdx % SERIES_COLORS.length], label: cat };
        colorIdx++;
      }
    }
    return styles;
  }, [categories, defaultCatStyles]);

  // Tooltip
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<VoronoiTooltipData>();

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  const xScale = scaleLinear<number>({
    domain: [0, 1],
    range: [0, innerWidth],
  });

  const yScale = scaleLinear<number>({
    domain: [0, 1],
    range: [innerHeight, 0],
  });

  // Filter data by visible categories
  const visibleData = useMemo(
    () => __data.filter((d) => isVisible(getCategory(d))),
    [__data, isVisible],
  );

  // Map data to pixel coordinates for Voronoi computation
  const pixelPoints: Point[] = useMemo(
    () =>
      visibleData.map((d) => ({
        x: xScale(getX(d)) ?? 0,
        y: yScale(getY(d)) ?? 0,
      })),
    [visibleData, innerWidth, innerHeight],
  );

  // Compute Voronoi cells
  const cells: Point[][] = useMemo(() => {
    const bounds = { x: 0, y: 0, w: innerWidth, h: innerHeight };
    return visibleData.map((_, i) => computeVoronoiCell(i, pixelPoints, bounds));
  }, [pixelPoints, innerWidth, innerHeight, visibleData]);

  // Compute center of chart for stagger ordering (center-outward)
  const centerX = innerWidth / 2;
  const centerY = innerHeight / 2;
  const staggerIndices = useMemo(() => {
    const dists = pixelPoints.map((p) =>
      Math.sqrt((p.x - centerX) ** 2 + (p.y - centerY) ** 2),
    );
    const maxDist = Math.max(...dists, 1);
    // Normalise to [0, count] for stagger delay
    return dists.map((d) => Math.round((d / maxDist) * visibleData.length));
  }, [pixelPoints, centerX, centerY, visibleData.length]);

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  /* ---- helpers: opacity from value ---- */
  const fillOpacityForDatum = (d: VoronoiDatum) => {
    // Modulate base opacity by value: range [baseOpacity * 0.5, baseOpacity * 1.6]
    const norm = (getValue(d) - 10) / 90; // 0..1
    return cell.fillOpacity * (0.5 + norm * 1.1);
  };

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
        <svg width={chartWidth} height={chartHeight} style={{ overflow: 'visible' }}>
          <Group left={margin.left} top={margin.top}>
            {/* Voronoi cells */}
            {visibleData.map((d, i) => {
              const pathD = polygonToPath(cells[i]);
              if (!pathD) return null;

              const color =
                catStyles[getCategory(d)]?.color ??
                catStyles.Alpha?.color ?? tokens.colors.series.blue;
              const isHovered = hoveredIndex === i;
              const opacity = isHovered
                ? cell.hoverFillOpacity
                : fillOpacityForDatum(d);

              return (
                <AnimatedElement
                  key={`cell-${uid}-${i}`}
                  animate={animate}
                  element="path"
                  d={pathD}
                  fill={color}
                  fillOpacity={opacity}
                  stroke={cell.stroke}
                  strokeWidth={cell.strokeWidth}
                  variants={cellVariants}
                  custom={staggerIndices[i]}
                  style={{ cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                    handleMouseMove(e, i, {
                      id: getId(d),
                      x: getX(d),
                      y: getY(d),
                      category: getCategory(d),
                      value: getValue(d),
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                />
              );
            })}

            {/* Data point dots */}
            {visibleData.map((d, i) => {
              const cx = pixelPoints[i].x;
              const cy = pixelPoints[i].y;
              const color =
                catStyles[getCategory(d)]?.color ??
                catStyles.Alpha?.color ?? tokens.colors.series.blue;

              return (
                <AnimatedElement
                  key={`dot-${uid}-${i}`}
                  animate={animate}
                  element="circle"
                  cx={cx}
                  cy={cy}
                  r={dot.radius}
                  fill={color}
                  stroke={dot.stroke}
                  strokeWidth={dot.strokeWidth}
                  variants={dotVariants}
                  custom={i}
                  style={{ pointerEvents: 'none' }}
                />
              );
            })}

            {/* Annotations */}
            {annotations && annotations.length > 0 && (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'cartesian',
                innerWidth,
                innerHeight,
                resolveX: (v) => xScale(v as number) ?? null,
                resolveY: (v) => yScale(v) ?? null,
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
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Point: {data.id}</div>
              <div>Category: {data.category}</div>
              <div>Value: {data.value}</div>
              <div>X: {data.x.toFixed(3)}</div>
              <div>Y: {data.y.toFixed(3)}</div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={categories.map((k) => ({
          key: k,
          label: catStyles[k]?.label ?? k,
          color: catStyles[k]?.color ?? tokens.colors.series.blue,
        }))}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="circle"
        position="right"
      />
    </div>
  );
}
