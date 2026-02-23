import React from 'react';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData } from './TreeLayout.data';
import { createTreeStyles } from './TreeLayout.styles';
import { createTreeLayoutMotion, nodeVariants as __nodeVariants_default, linkVariants as __linkVariants_default, labelVariants as __labelVariants_default } from './TreeLayout.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function TreeLayout({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createTreeStyles,
    createMotion: createTreeLayoutMotion,
    styleOverrides,
    motionOverrides,
  });
  const nodeVariants = (motionResult?.nodeVariants ?? __nodeVariants_default) as typeof __nodeVariants_default;
  const linkVariants = (motionResult?.linkVariants ?? __linkVariants_default) as typeof __linkVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;
  const { positionedNodes, treeLinks, nodeById } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ name: string; role: string; level: number }, string>();
  const { margin, nodeRadius, nodeStroke, nodeStrokeWidth, link, label, roleLabel, levelColors } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  /** Map normalised [0,1] positions to pixel coordinates. */
  const px = (nx: number) => nx * innerWidth;
  const py = (ny: number) => ny * innerHeight;

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group top={margin.top} left={margin.left}>
          {/* Links */}
          {treeLinks.map((lk) => {
            const source = nodeById.get(lk.sourceId)!;
            const target = nodeById.get(lk.targetId)!;
            const sx = px(source.nx);
            const sy = py(source.ny);
            const tx = px(target.nx);
            const ty = py(target.ny);
            const midY = (sy + ty) / 2;
            const d = `M${sx},${sy} C${sx},${midY} ${tx},${midY} ${tx},${ty}`;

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
          {positionedNodes.map((node) => {
            const cx = px(node.nx);
            const cy = py(node.ny);
            const fill = levelColors[node.level % levelColors.length];
            const isHovered = hoveredKey === node.id;

            return (
              <g key={`node-${uid}-${node.id}`}>
                <AnimatedElement
                  animate={animate}
                  element="circle"
                  cx={cx}
                  cy={cy}
                  r={isHovered ? nodeRadius * 1.3 : nodeRadius}
                  fill={fill}
                  stroke={nodeStroke}
                  strokeWidth={nodeStrokeWidth}
                  variants={nodeVariants}
                  custom={node.level}
                  style={{ transformOrigin: `${cx}px ${cy}px`, cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, node.id, { name: node.name, role: node.role, level: node.level })
                  }
                  onMouseLeave={handleMouseLeave}
                />
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={cx}
                  y={cy - nodeRadius - 10}
                  textAnchor="middle"
                  fill={label.fill}
                  fontSize={label.fontSize}
                  fontFamily={label.fontFamily}
                  fontWeight={label.fontWeight}
                  variants={labelVariants}
                  custom={node.level}
                  pointerEvents="none"
                >
                  {node.name}
                </AnimatedElement>
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={cx}
                  y={cy + nodeRadius + 12}
                  textAnchor="middle"
                  fill={roleLabel.fill}
                  fontSize={roleLabel.fontSize}
                  fontFamily={roleLabel.fontFamily}
                  fontWeight={roleLabel.fontWeight}
                  variants={labelVariants}
                  custom={node.level}
                  pointerEvents="none"
                >
                  {node.role}
                </AnimatedElement>
              </g>
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'hierarchy',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                if (typeof v === 'string') {
                  const node = nodeById.get(v);
                  return node ? px(node.nx) : null;
                }
                return typeof v === 'number' ? v * innerWidth : null;
              },
              resolveY: (v) => {
                if (typeof v === 'string') {
                  const node = nodeById.get(v);
                  return node ? py(node.ny) : null;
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.name}</div>
            <div>{data.role}</div>
            <div style={{ opacity: 0.7 }}>Level {data.level}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
