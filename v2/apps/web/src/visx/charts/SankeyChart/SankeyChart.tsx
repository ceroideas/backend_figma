import React, { useMemo } from 'react';
import { Group } from '@visx/group';
import { motion } from 'framer-motion';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { computeSankeyLayout, resolveData } from './SankeyChart.data';
import { createSankeyStyles } from './SankeyChart.styles';
import { createSankeyChartMotion, nodeVariants as __nodeVariants_default, linkVariants as __linkVariants_default } from './SankeyChart.motion';
import type { PositionedLink } from './SankeyChart.data';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useChartInView } from '@core/motion';

interface NodeTooltipData {
  kind: 'node';
  label: string;
  totalValue: number;
}

interface LinkTooltipData {
  kind: 'link';
  sourceLabel: string;
  targetLabel: string;
  value: number;
}

type SankeyTooltipData = NodeTooltipData | LinkTooltipData;

function formatValue(value: number): string {
  if (value >= 1000) {
    return value.toLocaleString();
  }
  return String(value);
}

export function SankeyChart({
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
  const { mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createSankeyStyles,
    createMotion: createSankeyChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const inView = useChartInView();
  const nodeVariants = (motionResult?.nodeVariants ?? __nodeVariants_default) as typeof __nodeVariants_default;
  const linkVariants = (motionResult?.linkVariants ?? __linkVariants_default) as typeof __linkVariants_default;
  const { sankeyNodes: __resolvedNodes, sankeyLinks: __resolvedLinks } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, nodeColors, nodeStroke, nodeStrokeWidth, link, label } =
    mergedStyles;

  const { hoveredKey: hoveredNodeId, handleMouseMove: handleNodeMouseMove, handleMouseLeave: handleNodeMouseLeave, tooltipProps } =
    useChartTooltip<SankeyTooltipData, string>();
  const [hoveredLinkKey, setHoveredLinkKey] = React.useState<string | null>(null);

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const layout = useMemo(() => {
    if (innerWidth <= 0 || innerHeight <= 0) return null;
    return computeSankeyLayout(
      __resolvedNodes,
      __resolvedLinks,
      innerWidth,
      innerHeight,
      nodeColors as Record<number, string[]>,
    );
  }, [__resolvedNodes, __resolvedLinks, innerWidth, innerHeight, nodeColors]);

  // Set of link keys connected to hovered node
  const connectedLinkKeys = useMemo(() => {
    if (!hoveredNodeId || !layout) return new Set<string>();
    const keys = new Set<string>();
    for (const lnk of layout.links) {
      if (lnk.source === hoveredNodeId || lnk.target === hoveredNodeId) {
        keys.add(`${lnk.source}->${lnk.target}`);
      }
    }
    return keys;
  }, [hoveredNodeId, layout]);

  if (innerWidth <= 0 || innerHeight <= 0 || !layout) return null;

  // Determine the number of columns for label placement
  const maxColumn = Math.max(...layout.nodes.map((n) => n.column));

  const handleLinkMouseMove = (
    event: React.MouseEvent<SVGPathElement>,
    lnk: PositionedLink,
  ) => {
    const key = `${lnk.source}->${lnk.target}`;
    setHoveredLinkKey(key);
    handleNodeMouseMove(event as unknown as React.MouseEvent, key, {
      kind: 'link',
      sourceLabel: lnk.sourceNode.label,
      targetLabel: lnk.targetNode.label,
      value: lnk.value,
    });
  };

  const handleLinkMouseLeave = () => {
    setHoveredLinkKey(null);
    handleNodeMouseLeave();
  };

  function getLinkOpacity(lnk: PositionedLink): number {
    const key = `${lnk.source}->${lnk.target}`;
    if (hoveredLinkKey === key || connectedLinkKeys.has(key)) {
      return link.hoverOpacity;
    }
    if (hoveredNodeId && !connectedLinkKeys.has(key)) {
      return 0.08;
    }
    return link.opacity;
  }

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {/* Links (rendered behind nodes) — need dynamic animate prop for hover opacity
              alongside animate variants, which AnimatedElement doesn't support */}
          {layout.links.map((lnk) => {
            const key = `${lnk.source}->${lnk.target}`;
            const currentOpacity = getLinkOpacity(lnk);
            const fillColor = lnk.sourceNode.color;

            return animate ? (
              <motion.path
                key={`link-${uid}-${key}`}
                d={lnk.path}
                fill={fillColor}
                stroke="none"
                variants={linkVariants}
                initial="hidden"
                animate={inView ? { opacity: currentOpacity } : 'hidden'}
                custom={lnk.sourceNode.column}
                style={{ cursor: 'pointer' }}
                transition={{ duration: 0.2 }}
                onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                  handleLinkMouseMove(e, lnk)
                }
                onMouseLeave={handleLinkMouseLeave}
              />
            ) : (
              <path
                key={`link-${uid}-${key}`}
                d={lnk.path}
                fill={fillColor}
                stroke="none"
                opacity={currentOpacity}
                style={{ cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                  handleLinkMouseMove(e, lnk)
                }
                onMouseLeave={handleLinkMouseLeave}
              />
            );
          })}

          {/* Nodes */}
          {layout.nodes.map((node) => {
            const isHovered = hoveredNodeId === node.id;

            return (
              <g key={`node-${uid}-${node.id}`}>
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={node.x}
                  y={node.y}
                  width={node.width}
                  height={node.height}
                  rx={0}
                  fill={node.color}
                  stroke={nodeStroke}
                  strokeWidth={isHovered ? nodeStrokeWidth + 1 : nodeStrokeWidth}
                  fillOpacity={isHovered ? 1 : 0.9}
                  variants={nodeVariants}
                  custom={node.column}
                  style={{
                    transformOrigin: `${node.x}px ${node.y + node.height / 2}px`,
                    cursor: 'pointer',
                  }}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleNodeMouseMove(e, node.id, {
                      kind: 'node',
                      label: node.label,
                      totalValue: node.totalValue,
                    })
                  }
                  onMouseLeave={handleNodeMouseLeave}
                />

                {/* Label */}
                <text
                  x={
                    node.column === 0
                      ? node.x - 6
                      : node.column === maxColumn
                        ? node.x + node.width + 6
                        : node.x + node.width / 2
                  }
                  y={node.y + node.height / 2}
                  textAnchor={
                    node.column === 0
                      ? 'end'
                      : node.column === maxColumn
                        ? 'start'
                        : 'middle'
                  }
                  dominantBaseline="central"
                  fill={label.fill}
                  fontSize={label.fontSize}
                  fontFamily={label.fontFamily}
                  fontWeight={label.fontWeight}
                  pointerEvents="none"
                >
                  {node.label}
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
                  const node = layout.nodes.find((n) => n.id === v || n.label === v);
                  return node ? node.x + node.width / 2 : null;
                }
                return typeof v === 'number' ? v * innerWidth : null;
              },
              resolveY: (v) => {
                if (typeof v === 'string') {
                  const node = layout.nodes.find((n) => n.id === v || n.label === v);
                  return node ? node.y + node.height / 2 : null;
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
        {(data) =>
          data.kind === 'node' ? (
            <div>
              <div style={{ fontWeight: 600 }}>{data.label}</div>
              <div>{formatValue(data.totalValue)} users</div>
            </div>
          ) : (
            <div>
              <div style={{ fontWeight: 600 }}>
                {data.sourceLabel} → {data.targetLabel}
              </div>
              <div>{formatValue(data.value)} users</div>
            </div>
          )
        }
      </ChartTooltip>
    </div>
  );
}
