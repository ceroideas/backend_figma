import React from 'react';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData } from './DuPontChart.data';
import type { DuPontDatum } from './DuPontChart.data';
import { createDuPontStyles } from './DuPontChart.styles';
import { createDuPontChartMotion, nodeVariants as __nodeVariants_default, linkVariants as __linkVariants_default, labelVariants as __labelVariants_default } from './DuPontChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function DuPontChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createDuPontStyles,
    createMotion: createDuPontChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const nodeVariants = (motionResult?.nodeVariants ?? __nodeVariants_default) as typeof __nodeVariants_default;
  const linkVariants = (motionResult?.linkVariants ?? __linkVariants_default) as typeof __linkVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const { dupontNodes: __data, dupontLinks, nodeById } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<DuPontDatum, string>();

  const { margin, node, link, levelColors, label, valueLabel, formulaLabel } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const px = (nx: number) => nx * innerWidth;
  const py = (ny: number) => ny * innerHeight;

  const nodeW = Math.min(node.width, innerWidth * 0.22);
  const nodeH = Math.min(node.height, innerHeight * 0.18);

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group top={margin.top} left={margin.left}>
          {/* Links */}
          {dupontLinks.map((lk) => {
            const source = nodeById.get(lk.sourceId)!;
            const target = nodeById.get(lk.targetId)!;
            const sx = px(source.nx) + nodeW;
            const sy = py(source.ny) + nodeH / 2;
            const tx = px(target.nx);
            const ty = py(target.ny) + nodeH / 2;
            const midX = (sx + tx) / 2;
            const d = `M${sx},${sy} C${midX},${sy} ${midX},${ty} ${tx},${ty}`;

            return (
              <AnimatedElement
                key={`link-${uid}-${lk.sourceId}-${lk.targetId}`}
                animate={animate}
                element="path"
                d={d}
                fill="none"
                stroke={link.stroke}
                strokeWidth={link.strokeWidth}
                opacity={link.opacity}
                variants={linkVariants}
                custom={target.level}
              />
            );
          })}

          {/* Nodes */}
          {__data.map((n) => {
            const x = px(n.nx);
            const y = py(n.ny);
            const fill = levelColors[n.level % levelColors.length];
            const isHovered = hoveredKey === n.id;

            return (
              <g key={`node-${uid}-${n.id}`}>
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={x}
                  y={y}
                  width={nodeW}
                  height={nodeH}
                  rx={node.radius}
                  fill={fill}
                  opacity={isHovered ? 1 : 0.9}
                  variants={nodeVariants}
                  custom={n.level}
                  style={{ transformOrigin: `${x + nodeW / 2}px ${y + nodeH / 2}px`, cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, n.id, n)
                  }
                  onMouseLeave={handleMouseLeave}
                />
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={x + nodeW / 2}
                  y={y + 18}
                  textAnchor="middle"
                  fill={label.fill}
                  fontSize={label.fontSize}
                  fontFamily={label.fontFamily}
                  fontWeight={label.fontWeight}
                  variants={labelVariants}
                  custom={n.level}
                  style={{ pointerEvents: 'none' }}
                >
                  {n.label}
                </AnimatedElement>
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={x + nodeW / 2}
                  y={y + 38}
                  textAnchor="middle"
                  fill={valueLabel.fill}
                  fontSize={valueLabel.fontSize}
                  fontFamily={valueLabel.fontFamily}
                  fontWeight={valueLabel.fontWeight}
                  variants={labelVariants}
                  custom={n.level}
                  style={{ pointerEvents: 'none' }}
                >
                  {n.value}
                </AnimatedElement>

                {/* Formula below node */}
                {n.formula && (
                  <text
                    x={x + nodeW / 2}
                    y={y + nodeH + 14}
                    textAnchor="middle"
                    fill={formulaLabel.fill}
                    fontSize={formulaLabel.fontSize}
                    fontFamily={formulaLabel.fontFamily}
                    fontWeight={formulaLabel.fontWeight}
                    style={{ pointerEvents: 'none' }}
                  >
                    {n.formula}
                  </text>
                )}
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
                  const found = nodeById.get(v);
                  return found ? px(found.nx) + nodeW / 2 : null;
                }
                return typeof v === 'number' ? v * innerWidth : null;
              },
              resolveY: (v) => {
                if (typeof v === 'string') {
                  const found = nodeById.get(v);
                  return found ? py(found.ny) + nodeH / 2 : null;
                }
                return typeof v === 'number' ? v * innerHeight : null;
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
            <div>Value: {data.value}</div>
            {data.formula && <div style={{ fontSize: 11, opacity: 0.7 }}>{data.formula}</div>}
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
