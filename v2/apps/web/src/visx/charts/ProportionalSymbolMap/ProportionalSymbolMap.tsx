import React from 'react';
import { scaleSqrt } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { getCity, getCountry, getPopulation, getProjectedX, getProjectedY, resolveData } from './ProportionalSymbolMap.data';
import type { SymbolMapDatum } from './ProportionalSymbolMap.data';
import { createSymbolMapStyles } from './ProportionalSymbolMap.styles';
import { createProportionalSymbolMapMotion, bubbleVariants as __bubbleVariants_default } from './ProportionalSymbolMap.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface MapTooltipData {
  city: string;
  country: string;
  population: number;
}

/* Simplified continental outlines as SVG path fragments for geographic context.
   These are very coarse polygons — just enough to give spatial orientation. */
const continentPaths = [
  // North America (simplified)
  'M 0.08,0.22 L 0.18,0.18 L 0.22,0.24 L 0.28,0.22 L 0.30,0.28 L 0.28,0.35 L 0.22,0.38 L 0.16,0.36 L 0.10,0.32 Z',
  // South America (simplified)
  'M 0.22,0.42 L 0.26,0.40 L 0.30,0.44 L 0.30,0.54 L 0.28,0.62 L 0.24,0.68 L 0.20,0.64 L 0.20,0.52 Z',
  // Europe (simplified)
  'M 0.46,0.18 L 0.52,0.16 L 0.56,0.18 L 0.56,0.24 L 0.52,0.28 L 0.48,0.26 L 0.46,0.22 Z',
  // Africa (simplified)
  'M 0.46,0.30 L 0.52,0.28 L 0.58,0.32 L 0.58,0.44 L 0.56,0.54 L 0.52,0.58 L 0.48,0.54 L 0.44,0.44 L 0.44,0.36 Z',
  // Asia (simplified)
  'M 0.56,0.14 L 0.68,0.12 L 0.78,0.16 L 0.86,0.22 L 0.84,0.32 L 0.78,0.36 L 0.70,0.34 L 0.64,0.30 L 0.58,0.26 L 0.56,0.20 Z',
  // Southeast Asia / Indonesia (simplified)
  'M 0.76,0.38 L 0.82,0.36 L 0.86,0.40 L 0.84,0.44 L 0.78,0.44 Z',
  // Australia (simplified)
  'M 0.82,0.52 L 0.90,0.50 L 0.94,0.54 L 0.92,0.60 L 0.86,0.62 L 0.82,0.58 Z',
];

/** Size legend: shows 3 reference circles to indicate scale */
function SizeLegend({
  sizeScale,
  x,
  y,
  styles,
}: {
  sizeScale: (v: number) => number;
  x: number;
  y: number;
  styles: ReturnType<typeof createSymbolMapStyles>;
}) {
  const { legend, bubble } = styles;
  const ticks = [5, 15, 25];
  const maxR = sizeScale(25);

  return (
    <g transform={`translate(${x},${y})`}>
      {ticks.map((t) => {
        const r = sizeScale(t);
        return (
          <g key={t}>
            <circle
              cx={maxR}
              cy={maxR * 2 - r}
              r={r}
              fill={legend.bubbleFill}
              stroke={legend.bubbleStroke}
              strokeWidth={legend.bubbleStrokeWidth}
            />
            <line
              x1={maxR + r}
              y1={maxR * 2 - r * 2}
              x2={maxR * 2 + 20}
              y2={maxR * 2 - r * 2}
              stroke={bubble.stroke}
              strokeWidth={0.5}
              strokeDasharray="2,2"
            />
            <text
              x={maxR * 2 + 22}
              y={maxR * 2 - r * 2}
              dy="0.35em"
              fontSize={legend.fontSize}
              fontFamily={legend.fontFamily}
              fill={legend.textColor}
            >
              {t}M
            </text>
          </g>
        );
      })}
      <text
        x={0}
        y={maxR * 2 + 14}
        fontSize={legend.fontSize}
        fontFamily={legend.fontFamily}
        fill={legend.textColor}
      >
        Population
      </text>
    </g>
  );
}

export function ProportionalSymbolMap({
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
    createStyles: createSymbolMapStyles,
    createMotion: createProportionalSymbolMapMotion,
    styleOverrides,
    motionOverrides,
  });
  const bubbleVariants = (motionResult?.bubbleVariants ?? __bubbleVariants_default) as typeof __bubbleVariants_default;
  const { symbolMapData: __data, populationDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, bubble, background, referenceLines, label, legend } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<MapTooltipData>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const sizeScale = scaleSqrt<number>({
    domain: populationDomain,
    range: [bubble.minRadius, bubble.maxRadius],
  });

  /* Sort data so smaller bubbles render on top (painter's algorithm) */
  const sortedData = [...__data].sort(
    (a, b) => getPopulation(b) - getPopulation(a),
  );

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {/* Background rectangle */}
          <rect
            x={0}
            y={0}
            width={innerWidth}
            height={innerHeight}
            fill={background.fill}
            stroke={background.stroke}
            strokeWidth={background.strokeWidth}
            rx={2}
          />

          {/* Simplified continental silhouettes */}
          {continentPaths.map((path, i) => {
            const scaled = path.replace(
              /(\d+\.?\d*),(\d+\.?\d*)/g,
              (_, xStr, yStr) => {
                const sx = parseFloat(xStr) * innerWidth;
                const sy = parseFloat(yStr) * innerHeight;
                return `${sx},${sy}`;
              },
            );
            return (
              <path
                key={`continent-${uid}-${i}`}
                d={scaled}
                fill={referenceLines.stroke}
                fillOpacity={0.06}
                stroke={referenceLines.stroke}
                strokeOpacity={referenceLines.strokeOpacity}
                strokeWidth={referenceLines.strokeWidth}
              />
            );
          })}

          {/* Faint reference grid lines (equator, prime meridian) */}
          {[0.5].map((yRatio) => (
            <line
              key={`h-${yRatio}`}
              x1={0}
              y1={yRatio * innerHeight}
              x2={innerWidth}
              y2={yRatio * innerHeight}
              stroke={referenceLines.stroke}
              strokeOpacity={referenceLines.strokeOpacity}
              strokeWidth={referenceLines.strokeWidth}
              strokeDasharray="4,4"
            />
          ))}
          {[0.5].map((xRatio) => (
            <line
              key={`v-${xRatio}`}
              x1={xRatio * innerWidth}
              y1={0}
              x2={xRatio * innerWidth}
              y2={innerHeight}
              stroke={referenceLines.stroke}
              strokeOpacity={referenceLines.strokeOpacity}
              strokeWidth={referenceLines.strokeWidth}
              strokeDasharray="4,4"
            />
          ))}

          {/* Bubbles — sorted largest-first so small ones are on top */}
          {sortedData.map((d, i) => {
            const cx = getProjectedX(d) * innerWidth;
            const cy = getProjectedY(d) * innerHeight;
            const r = sizeScale(getPopulation(d)) ?? bubble.minRadius;
            const isHovered = hoveredIndex === i;

            return (
              <AnimatedElement
                key={`bubble-${uid}-${getCity(d)}`}
                animate={animate}
                element="circle"
                cx={cx}
                cy={cy}
                r={r}
                fill={bubble.fill}
                fillOpacity={bubble.opacity}
                stroke={isHovered ? tokens.colors.surface : bubble.stroke}
                strokeOpacity={bubble.strokeOpacity}
                strokeWidth={isHovered ? 2 : bubble.strokeWidth}
                variants={bubbleVariants}
                custom={i}
                style={{
                  cursor: 'pointer',
                  filter: isHovered ? tokens.shadows.dropShadow : 'none',
                }}
                onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                  handleMouseMove(e, i, {
                    city: getCity(d),
                    country: getCountry(d),
                    population: getPopulation(d),
                  })
                }
                onMouseLeave={handleMouseLeave}
              />
            );
          })}

          {/* City labels for the largest bubbles */}
          {sortedData
            .filter((d) => getPopulation(d) >= label.populationThreshold)
            .map((d) => {
              const cx = getProjectedX(d) * innerWidth;
              const cy = getProjectedY(d) * innerHeight;
              const r = sizeScale(getPopulation(d)) ?? bubble.minRadius;
              return (
                <text
                  key={`label-${uid}-${getCity(d)}`}
                  x={cx}
                  y={cy - r - 3}
                  textAnchor="middle"
                  fill={label.fill}
                  fontSize={label.fontSize}
                  fontFamily={label.fontFamily}
                  pointerEvents="none"
                >
                  {getCity(d)}
                </text>
              );
            })}

          {/* Size legend */}
          <SizeLegend
            sizeScale={(v: number) => sizeScale(v) ?? bubble.minRadius}
            x={innerWidth - 90}
            y={innerHeight - 80}
            styles={mergedStyles}
          />

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                if (typeof v === 'number') return v * innerWidth;
                return null;
              },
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
        </Group>
      </svg>

      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div><strong>{data.city}</strong></div>
            <div>{data.country}</div>
            <div><strong>Population:</strong> {data.population}M</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
