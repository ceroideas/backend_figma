import React from 'react';
import { scaleBand, scaleSqrt } from '@visx/scale';
import {
  resolveData,
  strengthLabels,
  attractivenessLabels,
  getActionLabel,
  getName,
  getAttractiveness,
  getStrength,
  getRevenue,
} from './GEMcKinseyChart.data';
import type { GEMcKinseyDatum } from './GEMcKinseyChart.data';
import { createGEMcKinseyStyles, getZoneColor } from './GEMcKinseyChart.styles';
import { createGEMcKinseyChartMotion, cellVariants as __cellVariants_default, bubbleVariants as __bubbleVariants_default, labelVariants as __labelVariants_default } from './GEMcKinseyChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, MatrixFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { AnnotationLayer } from '@core/components';

interface GETooltipData {
  name: string;
  attractiveness: string;
  strength: string;
  revenue: number;
  action: string;
}

const gridDomain = ['1', '2', '3'];

export function GEMcKinseyChart({
  width,
  height,
  animate = true,
  styleOverrides,
  motionOverrides,
  externalData,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
}: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createGEMcKinseyStyles,
    createMotion: createGEMcKinseyChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const { geData: data, revenueDomain: rDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const cellVariants = (motionResult as ReturnType<typeof createGEMcKinseyChartMotion> | null)?.cellVariants ?? __cellVariants_default;
  const bubbleVariants = (motionResult as ReturnType<typeof createGEMcKinseyChartMotion> | null)?.bubbleVariants ?? __bubbleVariants_default;
  const labelVariants = (motionResult as ReturnType<typeof createGEMcKinseyChartMotion> | null)?.labelVariants ?? __labelVariants_default;

  const {
    margin,
    zones,
    cellBorder,
    bubble,
    bubbleColors,
    actionLabel,
    nameLabel,
    axisLabel,
    categoryLabel,
  } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } = useChartTooltip<GETooltipData>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // X-axis: Competitive Strength (Strong on left, Weak on right)
  const xScale = scaleBand<string>({
    domain: [...gridDomain].reverse(),
    range: [0, innerWidth],
    padding: 0.04,
  });

  // Y-axis: Industry Attractiveness (High at top, Low at bottom)
  const yScale = scaleBand<string>({
    domain: [...gridDomain].reverse(),
    range: [0, innerHeight],
    padding: 0.04,
  });

  const sizeScale = scaleSqrt<number>({
    domain: rDomain,
    range: [bubble.minRadius, bubble.maxRadius],
  });

  const cellWidth = xScale.bandwidth();
  const cellHeight = yScale.bandwidth();

  if (cellWidth <= 0 || cellHeight <= 0) return null;

  // Build grid cells
  const cells: { strength: number; attractiveness: number }[] = [];
  for (let s = 1; s <= 3; s++) {
    for (let a = 1; a <= 3; a++) {
      cells.push({ strength: s, attractiveness: a });
    }
  }

  // Group data by cell
  const dataByCell: Record<string, GEMcKinseyDatum[]> = {};
  data.forEach((d) => {
    const key = `${d.strength}-${d.attractiveness}`;
    if (!dataByCell[key]) dataByCell[key] = [];
    dataByCell[key].push(d);
  });

  let bubbleIndex = 0;

  // Annotation resolver
  const resolver: CoordinateResolver = {
    coordSystem: 'matrix',
    innerWidth,
    innerHeight,
    resolveX: (v) => {
      const pos = xScale(String(v));
      return pos != null ? pos + cellWidth / 2 : null;
    },
    resolveY: (v) => {
      const pos = yScale(String(v));
      return pos != null ? pos + cellHeight / 2 : null;
    },
  };

  return (
    <div style={{ position: 'relative' }}>
      <MatrixFrame
        width={width}
        height={height}
        margin={margin}
        rowScale={yScale}
        colScale={xScale}
        colTitle={'Competitive Strength \u2192'}
        rowTitle={'Industry Attractiveness \u2192'}
        colTitleOffset={40}
        rowTitleOffset={-50}
        labelStyle={{
          fill: categoryLabel.fill,
          fontSize: categoryLabel.fontSize,
          fontFamily: categoryLabel.fontFamily,
          fontWeight: categoryLabel.fontWeight,
        }}
        colLabelProps={(_label, i) => ({
          children: [...strengthLabels].reverse()[i],
        })}
        rowLabelProps={(_label, i) => ({
          children: [...attractivenessLabels].reverse()[i],
        })}
        titleStyle={{
          fill: axisLabel.fill,
          fontSize: axisLabel.fontSize,
          fontFamily: axisLabel.fontFamily,
          fontWeight: axisLabel.fontWeight,
        }}
      >
        {/* Grid cells with zone colors */}
        {cells.map((c, i) => {
          const cx = xScale(String(c.strength)) ?? 0;
          const cy = yScale(String(c.attractiveness)) ?? 0;
          const zoneKey = getZoneColor(c.strength, c.attractiveness);
          const zone = zones[zoneKey];
          const label = getActionLabel(c.strength, c.attractiveness);

          return (
            <g key={`cell-${uid}-${c.strength}-${c.attractiveness}`}>
              <AnimatedElement
                animate={animate}
                element="rect"
                x={cx}
                y={cy}
                width={cellWidth}
                height={cellHeight}
                fill={zone.fill}
                fillOpacity={zone.fillOpacity}
                stroke={cellBorder.stroke}
                strokeWidth={cellBorder.strokeWidth}
                rx={2}
                variants={cellVariants}
                custom={i}
              />
              {/* Action label */}
              <text
                x={cx + cellWidth / 2}
                y={cy + 14}
                textAnchor="middle"
                fontSize={actionLabel.fontSize}
                fontFamily={actionLabel.fontFamily}
                fill={actionLabel.fill}
                fontWeight={actionLabel.fontWeight}
                style={{ pointerEvents: 'none' }}
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* Bubbles for each business unit */}
        {data.map((d, i) => {
          const cx = (xScale(String(d.strength)) ?? 0) + cellWidth / 2;
          const cy = (yScale(String(d.attractiveness)) ?? 0) + cellHeight / 2;
          const r = sizeScale(getRevenue(d));
          const zoneKey = getZoneColor(d.strength, d.attractiveness);
          const color = bubbleColors[zoneKey];
          const isHovered = hoveredKey === i;

          // Offset bubbles sharing a cell
          const cellKey = `${d.strength}-${d.attractiveness}`;
          const siblings = dataByCell[cellKey];
          const sibIndex = siblings.indexOf(d);
          const offsetX = siblings.length > 1 ? (sibIndex - (siblings.length - 1) / 2) * (r + 4) : 0;

          const currentBubbleIndex = bubbleIndex++;

          return (
            <g key={`bubble-${uid}-${i}`}>
              <AnimatedElement
                animate={animate}
                element="circle"
                cx={cx + offsetX}
                cy={cy + 8}
                r={r}
                fill={color}
                stroke={bubble.stroke}
                strokeWidth={isHovered ? bubble.strokeWidth + 1 : bubble.strokeWidth}
                opacity={bubble.opacity}
                variants={bubbleVariants}
                custom={currentBubbleIndex}
                style={{ cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                  handleMouseMove(e, i, {
                    name: getName(d),
                    attractiveness: attractivenessLabels[getAttractiveness(d) - 1],
                    strength: strengthLabels[getStrength(d) - 1],
                    revenue: getRevenue(d),
                    action: getActionLabel(getStrength(d), getAttractiveness(d)),
                  })
                }
                onMouseLeave={handleMouseLeave}
              />
              {/* BU name label */}
              <AnimatedElement
                animate={animate}
                element="text"
                x={cx + offsetX}
                y={cy + 8 + r + 10}
                textAnchor="middle"
                fontSize={nameLabel.fontSize}
                fontFamily={nameLabel.fontFamily}
                fill={nameLabel.fill}
                variants={labelVariants}
                custom={currentBubbleIndex}
                style={{ pointerEvents: 'none' }}
              >
                {getName(d)}
              </AnimatedElement>
            </g>
          );
        })}

        {/* Annotation layer */}
        {annotations && annotations.length > 0 && (
          <AnnotationLayer
            annotations={annotations}
            resolver={resolver}
            animate={animate}
            editorActive={editorActive}
            selectedId={selectedAnnotationId}
            onSelect={onAnnotationSelect}
          />
        )}
      </MatrixFrame>

      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(d) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 2 }}>{d.name}</div>
            <div><strong>Attractiveness:</strong> {d.attractiveness}</div>
            <div><strong>Strength:</strong> {d.strength}</div>
            <div><strong>Revenue:</strong> ${d.revenue}M</div>
            <div style={{ marginTop: 4, color: tokens.colors.textMuted, fontSize: 11 }}>{d.action}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
