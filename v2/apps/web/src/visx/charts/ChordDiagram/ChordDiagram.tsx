import React, { useMemo } from 'react';
import { Arc } from '@visx/shape';
import { useChartSetup, useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, RadialFrame } from '@core/components';
import { resolveData, entityTotalFromMatrix } from './ChordDiagram.data';
import { createChordStyles } from './ChordDiagram.styles';
import { createChordDiagramMotion, arcVariants as __arcVariants_default, ribbonVariants as __ribbonVariants_default } from './ChordDiagram.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ArcSegment {
  entityIndex: number;
  startAngle: number;
  endAngle: number;
}

interface RibbonDatum {
  sourceIndex: number;
  targetIndex: number;
  sourceStartAngle: number;
  sourceEndAngle: number;
  targetStartAngle: number;
  targetEndAngle: number;
  value: number;
}

type ArcTooltipData = { kind: 'arc'; name: string; total: number };
type RibbonTooltipData = {
  kind: 'ribbon';
  from: string;
  to: string;
  value: number;
};
type TooltipData = ArcTooltipData | RibbonTooltipData;

/* ------------------------------------------------------------------ */
/*  Chord layout computation                                           */
/* ------------------------------------------------------------------ */

function computeChordLayout(mat: number[][], gap: number) {
  const n = mat.length;

  // Total flow per entity (outgoing + incoming)
  const totals: number[] = [];
  let grandTotal = 0;
  for (let i = 0; i < n; i++) {
    let t = 0;
    for (let j = 0; j < n; j++) {
      t += mat[i][j] + mat[j][i];
    }
    totals.push(t);
    grandTotal += t;
  }
  // grandTotal counts each flow twice (once as outgoing, once as incoming)
  grandTotal /= 2;

  const totalAngle = 2 * Math.PI - n * gap;

  // Each entity's arc spans proportional to its total flow
  const entityAngles: number[] = totals.map(
    (t) => (t / (grandTotal * 2)) * totalAngle,
  );

  // Build arc segments
  const arcs: ArcSegment[] = [];
  let cursor = 0;
  for (let i = 0; i < n; i++) {
    arcs.push({
      entityIndex: i,
      startAngle: cursor,
      endAngle: cursor + entityAngles[i],
    });
    cursor += entityAngles[i] + gap;
  }

  // For each entity, track how much of its arc has been allocated to ribbons
  const arcCursors = arcs.map((a) => a.startAngle);

  // Build ribbons
  const ribbons: RibbonDatum[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const flowIJ = mat[i][j];
      const flowJI = mat[j][i];
      const totalFlow = flowIJ + flowJI;
      if (totalFlow === 0) continue;

      // Source arc span (on entity i's arc) proportional to totalFlow / entity i's total
      const sourceSpan =
        totals[i] > 0
          ? (totalFlow / totals[i]) * entityAngles[i]
          : 0;
      const sourceStart = arcCursors[i];
      const sourceEnd = sourceStart + sourceSpan;
      arcCursors[i] = sourceEnd;

      // Target arc span (on entity j's arc)
      const targetSpan =
        totals[j] > 0
          ? (totalFlow / totals[j]) * entityAngles[j]
          : 0;
      const targetStart = arcCursors[j];
      const targetEnd = targetStart + targetSpan;
      arcCursors[j] = targetEnd;

      ribbons.push({
        sourceIndex: i,
        targetIndex: j,
        sourceStartAngle: sourceStart,
        sourceEndAngle: sourceEnd,
        targetStartAngle: targetStart,
        targetEndAngle: targetEnd,
        value: totalFlow,
      });
    }
  }

  return { arcs, ribbons };
}

/* ------------------------------------------------------------------ */
/*  Ribbon path builder (cubic bezier through center)                  */
/* ------------------------------------------------------------------ */

function ribbonPath(
  r: number,
  sStart: number,
  sEnd: number,
  tStart: number,
  tEnd: number,
): string {
  const toXY = (angle: number) => ({
    x: r * Math.sin(angle),
    y: -r * Math.cos(angle),
  });

  const s0 = toXY(sStart);
  const s1 = toXY(sEnd);
  const t0 = toXY(tStart);
  const t1 = toXY(tEnd);

  // Draw: arc on source -> bezier to target start -> arc on target -> bezier back
  return [
    `M${s0.x},${s0.y}`,
    `A${r},${r} 0 0,1 ${s1.x},${s1.y}`,
    `Q0,0 ${t0.x},${t0.y}`,
    `A${r},${r} 0 0,1 ${t1.x},${t1.y}`,
    `Q0,0 ${s0.x},${s0.y}`,
    'Z',
  ].join(' ');
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function ChordDiagram({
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
    createStyles: createChordStyles,
    createMotion: createChordDiagramMotion,
    styleOverrides,
    motionOverrides,
  });
  const arcVariants = (motionResult?.arcVariants ?? __arcVariants_default) as typeof __arcVariants_default;
  const ribbonVariants = (motionResult?.ribbonVariants ?? __ribbonVariants_default) as typeof __ribbonVariants_default;

  const { entities: __data, matrix: __matrix } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { entityColors, ribbon, arc, label, gap } = mergedStyles;

  const { hoveredKey: hoveredEntity, handleMouseMove, handleMouseLeave, tooltipProps, showTooltip, hideTooltip } =
    useChartTooltip<TooltipData, number>();

  const { arcs, ribbons } = useMemo(
    () => computeChordLayout(__matrix, gap as number),
    [__matrix, gap],
  );

  const padding = 48;
  const outerRadius = Math.min(width - padding * 2, height - padding * 2) / 2;
  const innerRadius = outerRadius - (arc.width as number);

  if (outerRadius <= 0) return null;

  /* --- Ribbon opacity logic --- */

  const getRibbonOpacity = (r: RibbonDatum): number => {
    if (hoveredEntity === null) return ribbon.opacityDefault as number;
    if (r.sourceIndex === hoveredEntity || r.targetIndex === hoveredEntity) {
      return ribbon.opacityHover as number;
    }
    return ribbon.opacityFaded as number;
  };

  /* --- Render --- */

  return (
    <div style={{ position: 'relative' }}>
      <RadialFrame width={width} height={height} padding={padding}>
          {/* Ribbons (render behind arcs) */}
          {ribbons.map((r, idx) => {
            const d = ribbonPath(
              innerRadius,
              r.sourceStartAngle,
              r.sourceEndAngle,
              r.targetStartAngle,
              r.targetEndAngle,
            );
            const fill =
              entityColors[r.sourceIndex % entityColors.length];
            const opacity = getRibbonOpacity(r);

            return (
              <AnimatedElement
                key={`ribbon-${uid}-${idx}`}
                animate={animate}
                element="path"
                d={d}
                fill={fill}
                opacity={opacity}
                style={{
                  cursor: 'pointer',
                  transformOrigin: '0px 0px',
                }}
                variants={ribbonVariants}
                custom={idx}
                onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                  handleMouseMove(e, idx, {
                    kind: 'ribbon',
                    from: __data[r.sourceIndex]?.name ?? '',
                    to: __data[r.targetIndex]?.name ?? '',
                    value: r.value,
                  })
                }
                onMouseLeave={handleMouseLeave}
              />
            );
          })}

          {/* Outer arcs */}
          {arcs.map((a, i) => {
            const fill = entityColors[i % entityColors.length];
            const isHovered = hoveredEntity === i;

            return (
              <g key={`arc-group-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="g"
                  variants={arcVariants}
                  custom={i}
                  style={{ transformOrigin: '0px 0px' }}
                >
                  <Arc
                    startAngle={a.startAngle}
                    endAngle={a.endAngle}
                    innerRadius={innerRadius}
                    outerRadius={isHovered ? outerRadius + 4 : outerRadius}
                  >
                    {({ path }) => (
                      <path
                        d={path(null as any) ?? ''}
                        fill={fill}
                        stroke={arc.stroke as string}
                        strokeWidth={arc.strokeWidth as number}
                        style={{
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseMove={(e) => handleMouseMove(e, i, {
                          kind: 'arc',
                          name: __data[i]?.name ?? '',
                          total: entityTotalFromMatrix(__matrix, i),
                        })}
                        onMouseLeave={handleMouseLeave}
                      />
                    )}
                  </Arc>
                </AnimatedElement>

                {/* Entity label */}
                {(() => {
                  const midAngle = (a.startAngle + a.endAngle) / 2;
                  const labelRadius = outerRadius + 14;
                  const lx = labelRadius * Math.sin(midAngle);
                  const ly = -labelRadius * Math.cos(midAngle);

                  let textAnchor: 'start' | 'middle' | 'end' = 'middle';
                  if (Math.sin(midAngle) > 0.1) textAnchor = 'start';
                  else if (Math.sin(midAngle) < -0.1) textAnchor = 'end';

                  const angleDeg = (midAngle * 180) / Math.PI;
                  const flip = angleDeg > 90 && angleDeg < 270;
                  const rotation = flip ? angleDeg - 180 : angleDeg;

                  return (
                    <text
                      x={lx}
                      y={ly}
                      textAnchor={textAnchor}
                      dominantBaseline="central"
                      fill={label.fill as string}
                      fontSize={label.fontSize as number}
                      fontFamily={label.fontFamily as string}
                      fontWeight={
                        hoveredEntity === i
                          ? 700
                          : (label.fontWeight as number)
                      }
                      transform={`rotate(${rotation}, ${lx}, ${ly})`}
                      pointerEvents="none"
                    >
                      {__data[i]?.name ?? ''}
                    </text>
                  );
                })()}
              </g>
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'polar',
              innerWidth: outerRadius * 2,
              innerHeight: outerRadius * 2,
              resolveX: (v) => {
                if (typeof v === 'number') return v;
                return null;
              },
              resolveY: (v) => {
                if (typeof v === 'number') return v;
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
      </RadialFrame>

      {/* Tooltip */}
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => data.kind === 'arc' ? (
          <>
            <div style={{ fontWeight: 600 }}>{data.name}</div>
            <div>Total flow: {data.total} hours</div>
          </>
        ) : (
          <>
            <div style={{ fontWeight: 600 }}>
              {data.from} &rarr; {data.to}
            </div>
            <div>{data.value} hours</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
