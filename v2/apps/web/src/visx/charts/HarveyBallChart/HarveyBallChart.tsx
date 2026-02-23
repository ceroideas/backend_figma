import React from 'react';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData } from './HarveyBallChart.data';
import { createHarveyBallStyles } from './HarveyBallChart.styles';
import { createHarveyBallChartMotion, ballVariants as __ballVariants_default } from './HarveyBallChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface HarveyBallTooltipData {
  feature: string;
  criteria: string;
  value: number;
}

/**
 * Build an SVG arc path for a Harvey ball filled portion.
 * The fill starts from 12-o'clock and sweeps clockwise.
 */
function harveyArcPath(cx: number, cy: number, r: number, pct: number): string {
  if (pct === 0) return '';
  if (pct === 100) {
    return [
      `M ${cx} ${cy - r}`,
      `A ${r} ${r} 0 1 1 ${cx} ${cy + r}`,
      `A ${r} ${r} 0 1 1 ${cx} ${cy - r}`,
      'Z',
    ].join(' ');
  }

  const angle = (pct / 100) * 2 * Math.PI;
  const largeArc = pct > 50 ? 1 : 0;

  const startX = cx;
  const startY = cy - r;
  const endX = cx + r * Math.sin(angle);
  const endY = cy - r * Math.cos(angle);

  return [
    `M ${cx} ${cy}`,
    `L ${startX} ${startY}`,
    `A ${r} ${r} 0 ${largeArc} 1 ${endX} ${endY}`,
    'Z',
  ].join(' ');
}

export function HarveyBallChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createHarveyBallStyles,
    createMotion: createHarveyBallChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const ballVariants = (motionResult?.ballVariants ?? __ballVariants_default) as typeof __ballVariants_default;
  const { harveyBallData: __data, features, criteria } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, ball, cell, rowLabel, columnHeader } = mergedStyles;
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<HarveyBallTooltipData, string>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;
  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const numCols = criteria.length;
  const numRows = features.length;
  const colSpacing = Math.min(cell.colSpacing, innerWidth / numCols);
  const rowSpacing = Math.min(cell.rowSpacing, (innerHeight) / numRows);
  const radius = Math.min(ball.radius, colSpacing * 0.35, rowSpacing * 0.4);

  const dataLookup: Record<string, Record<string, number>> = {};
  for (const d of __data) {
    if (!dataLookup[d.feature]) dataLookup[d.feature] = {};
    dataLookup[d.feature][d.criteria] = d.value;
  }

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {/* Column headers */}
          {criteria.map((crit, ci) => (
            <text
              key={`header-${uid}-${ci}`}
              x={ci * colSpacing + colSpacing / 2}
              y={-12}
              textAnchor="middle"
              fontSize={columnHeader.fontSize}
              fontFamily={columnHeader.fontFamily}
              fontWeight={columnHeader.fontWeight}
              fill={columnHeader.fill}
            >
              {crit}
            </text>
          ))}

          {/* Rows */}
          {features.map((feature, ri) => {
            const cy = ri * rowSpacing + rowSpacing / 2;

            return (
              <g key={`row-${uid}-${ri}`}>
                {/* Row label */}
                <text
                  x={-12}
                  y={cy}
                  textAnchor="end"
                  dominantBaseline="central"
                  fontSize={rowLabel.fontSize}
                  fontFamily={rowLabel.fontFamily}
                  fontWeight={rowLabel.fontWeight}
                  fill={rowLabel.fill}
                >
                  {feature}
                </text>

                {/* Harvey balls for each criteria column */}
                {criteria.map((crit, ci) => {
                  const cx = ci * colSpacing + colSpacing / 2;
                  const value = dataLookup[feature]?.[crit] ?? 0;
                  const staggerIndex = ri * numCols + ci;
                  const arcPath = harveyArcPath(cx, cy, radius, value);
                  const ballKey = `${ri}-${ci}`;

                  return (
                    <AnimatedElement
                      key={`ball-${uid}-${ri}-${ci}`}
                      animate={animate}
                      element="g"
                      variants={ballVariants}
                      custom={staggerIndex}
                      style={{ cursor: 'pointer', transformOrigin: `${cx}px ${cy}px` }}
                      onMouseMove={(e: React.MouseEvent<SVGGElement>) =>
                        handleMouseMove(e, ballKey, { feature, criteria: crit, value })
                      }
                      onMouseLeave={handleMouseLeave}
                    >
                      {/* Empty background circle */}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={radius}
                        fill={ball.emptyColor}
                        stroke={ball.strokeColor}
                        strokeWidth={ball.strokeWidth}
                      />
                      {/* Filled arc */}
                      {arcPath && (
                        <path
                          d={arcPath}
                          fill={ball.fillColor}
                        />
                      )}
                      {/* Stroke ring on top */}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={radius}
                        fill="transparent"
                        stroke={ball.strokeColor}
                        strokeWidth={ball.strokeWidth}
                      />
                    </AnimatedElement>
                  );
                })}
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
                if (typeof v === 'number' && v >= 0 && v < numCols) {
                  return v * colSpacing + colSpacing / 2;
                }
                const ci = criteria.indexOf(String(v));
                return ci >= 0 ? ci * colSpacing + colSpacing / 2 : null;
              },
              resolveY: (v) => {
                if (typeof v === 'number' && v >= 0 && v < numRows) {
                  return v * rowSpacing + rowSpacing / 2;
                }
                const ri = features.indexOf(String(v));
                return ri >= 0 ? ri * rowSpacing + rowSpacing / 2 : null;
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.feature}</div>
            <div>{data.criteria}: {data.value}%</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
