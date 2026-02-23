import React from 'react';
import { scaleBand, scaleSqrt } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, MatrixFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import {
  resolveData,
  performanceLabels,
  potentialLabels,
  getZoneLabel,
  getName,
  getPerformance,
  getPotential,
  getHeadcount,
} from './NineBoxChart.data';
import type { NineBoxDatum } from './NineBoxChart.data';
import { createNineBoxStyles, getZoneColor } from './NineBoxChart.styles';
import { createNineBoxChartMotion, cellVariants as __cellVariants_default, bubbleVariants as __bubbleVariants_default, labelVariants as __labelVariants_default } from './NineBoxChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface NineBoxTooltipData {
  name: string;
  performance: string;
  potential: string;
  headcount: number;
  zone: string;
}

const gridDomain = ['1', '2', '3'];

export function NineBoxChart({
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
    createStyles: createNineBoxStyles,
    createMotion: createNineBoxChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const cellVariants = (motionResult?.cellVariants ?? __cellVariants_default) as typeof __cellVariants_default;
  const bubbleVariants = (motionResult?.bubbleVariants ?? __bubbleVariants_default) as typeof __bubbleVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const { nineBoxData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const {
    margin,
    zones,
    cellBorder,
    bubble,
    bubbleColors,
    zoneLabel,
    nameLabel,
    axisLabel,
    categoryLabel,
  } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<NineBoxTooltipData>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand<string>({
    domain: gridDomain,
    range: [0, innerWidth],
    padding: 0.04,
  });

  // Y-axis: potential 1 at bottom, 3 at top => reversed domain
  const yScale = scaleBand<string>({
    domain: [...gridDomain].reverse(),
    range: [0, innerHeight],
    padding: 0.04,
  });

  const sizeScale = scaleSqrt<number>({
    domain: [0, Math.max(...__data.map(getHeadcount))],
    range: [bubble.minRadius, bubble.maxRadius],
  });

  const cellWidth = xScale.bandwidth();
  const cellHeight = yScale.bandwidth();

  if (cellWidth <= 0 || cellHeight <= 0) return null;

  // Build grid cells
  const cells: { perf: number; pot: number }[] = [];
  for (let perf = 1; perf <= 3; perf++) {
    for (let pot = 1; pot <= 3; pot++) {
      cells.push({ perf, pot });
    }
  }

  // Group data by cell
  const dataByCell: Record<string, NineBoxDatum[]> = {};
  __data.forEach((d) => {
    const key = `${d.performance}-${d.potential}`;
    if (!dataByCell[key]) dataByCell[key] = [];
    dataByCell[key].push(d);
  });

  let bubbleIndex = 0;

  return (
    <div style={{ position: 'relative' }}>
      <MatrixFrame
        width={width}
        height={height}
        margin={margin}
        rowScale={yScale}
        colScale={xScale}
        colTitle={'Performance \u2192'}
        rowTitle={'Potential \u2192'}
        colTitleOffset={40}
        rowTitleOffset={-50}
        labelStyle={{
          fill: categoryLabel.fill,
          fontSize: categoryLabel.fontSize,
          fontFamily: categoryLabel.fontFamily,
          fontWeight: categoryLabel.fontWeight,
        }}
        colLabelProps={(_label, i) => ({
          children: performanceLabels[i],
        })}
        rowLabelProps={(_label, i) => ({
          children: potentialLabels[i],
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
          const cx = xScale(String(c.perf)) ?? 0;
          const cy = yScale(String(c.pot)) ?? 0;
          const zoneKey = getZoneColor(c.perf, c.pot);
          const zone = zones[zoneKey];
          const label = getZoneLabel(c.perf, c.pot);

          return (
            <g key={`cell-${uid}-${c.perf}-${c.pot}`}>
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
              {/* Zone label */}
              <text
                x={cx + cellWidth / 2}
                y={cy + 14}
                textAnchor="middle"
                fontSize={zoneLabel.fontSize}
                fontFamily={zoneLabel.fontFamily}
                fill={zoneLabel.fill}
                fontWeight={zoneLabel.fontWeight}
                style={{ pointerEvents: 'none' }}
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* Bubbles for each data point */}
        {__data.map((d, i) => {
          const cx = (xScale(String(d.performance)) ?? 0) + cellWidth / 2;
          const cy = (yScale(String(d.potential)) ?? 0) + cellHeight / 2;
          const r = sizeScale(getHeadcount(d));
          const zoneKey = getZoneColor(d.performance, d.potential);
          const color = bubbleColors[zoneKey];
          const isHovered = hoveredKey === i;

          // Offset bubbles sharing a cell
          const cellKey = `${d.performance}-${d.potential}`;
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
                    performance: performanceLabels[getPerformance(d) - 1],
                    potential: potentialLabels[getPotential(d) - 1],
                    headcount: getHeadcount(d),
                    zone: getZoneLabel(getPerformance(d), getPotential(d)),
                  })
                }
                onMouseLeave={handleMouseLeave}
              />
              {/* Name label below bubble */}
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

        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'pixel',
            innerWidth,
            innerHeight,
            resolveX: (v) => {
              if (typeof v === 'number') return v;
              // Map performance level string to pixel center
              const pos = xScale(v);
              return pos != null ? pos + cellWidth / 2 : null;
            },
            resolveY: (v) => {
              if (typeof v === 'number') return v;
              const pos = yScale(v);
              return pos != null ? pos + cellHeight / 2 : null;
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

      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 2 }}>{data.name}</div>
            <div><strong>Performance:</strong> {data.performance}</div>
            <div><strong>Potential:</strong> {data.potential}</div>
            <div><strong>Headcount:</strong> {data.headcount}</div>
            <div style={{ marginTop: 4, color: tokens.colors.textMuted, fontSize: 11 }}>{data.zone}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
