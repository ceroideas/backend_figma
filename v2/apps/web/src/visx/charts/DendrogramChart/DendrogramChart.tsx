import React, { useState, useMemo } from 'react';
import { Tree, hierarchy } from '@visx/hierarchy';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData } from './DendrogramChart.data';
import type { DendroNode } from './DendrogramChart.data';
import { createDendrogramStyles } from './DendrogramChart.styles';
import { createDendrogramChartMotion, linkVariants as __linkVariants_default, nodeVariants as __nodeVariants_default } from './DendrogramChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface DendrogramTooltipData {
  name: string;
  depth: number;
  childCount: number;
}

/** Build a vertical bezier link path from parent to child. */
function linkPath(
  parentX: number,
  parentY: number,
  childX: number,
  childY: number,
): string {
  const midY = (parentY + childY) / 2;
  return `M${parentX},${parentY} C${parentX},${midY} ${childX},${midY} ${childX},${childY}`;
}

/** Collect all node IDs that are descendants of a given node (inclusive). */
function collectSubtreeNames(node: DendroNode): Set<string> {
  const names = new Set<string>();
  function walk(n: DendroNode) {
    names.add(n.name);
    if (n.children) {
      for (const child of n.children) walk(child);
    }
  }
  walk(node);
  return names;
}

export function DendrogramChart({
  width,
  height,
  animate = true,
  annotations, editorActive, selectedAnnotationId, onAnnotationSelect,
  styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createDendrogramStyles,
    createMotion: createDendrogramChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const linkVariants = (motionResult?.linkVariants ?? __linkVariants_default) as typeof __linkVariants_default;
  const nodeVariants = (motionResult?.nodeVariants ?? __nodeVariants_default) as typeof __nodeVariants_default;
  const { dendrogramData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { link, node: nodeStyles, label, margin } = mergedStyles;

  const [highlightedNames, setHighlightedNames] = useState<Set<string>>(
    new Set(),
  );

  const { hoveredKey, handleMouseMove, handleMouseLeave: hookMouseLeave, tooltipProps } =
    useChartTooltip<DendrogramTooltipData, string>();

  const handleNodeMouseMove = (
    event: React.MouseEvent<SVGCircleElement>,
    nodeData: DendroNode,
    depth: number,
  ) => {
    setHighlightedNames(collectSubtreeNames(nodeData));
    handleMouseMove(event, nodeData.name, {
      name: nodeData.name,
      depth,
      childCount: nodeData.children?.length ?? 0,
    });
  };

  const handleNodeMouseLeave = () => {
    setHighlightedNames(new Set());
    hookMouseLeave();
  };

  const root = useMemo(
    () => hierarchy<DendroNode>(__data),
    [__data],
  );

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  /** Get node style based on depth. */
  const getNodeStyle = (depth: number) => {
    if (depth === 0) return nodeStyles.root;
    if (depth === 1) return nodeStyles.category;
    return nodeStyles.leaf;
  };

  /** Get label style based on depth. */
  const getLabelStyle = (depth: number) => {
    if (depth <= 1) return label.category;
    return label.leaf;
  };

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          <Tree<DendroNode> root={root} size={[innerWidth, innerHeight]}>
            {(tree) => {
              const links = tree.links();
              const nodes = tree.descendants();

              let linkStaggerIndex = 0;

              return (
                <Group>
                  {/* Links */}
                  {links.map((l) => {
                    const d = linkPath(l.source.x, l.source.y, l.target.x, l.target.y);
                    const isHighlighted =
                      highlightedNames.size > 0 &&
                      highlightedNames.has(l.source.data.name) &&
                      highlightedNames.has(l.target.data.name);
                    const isDimmed =
                      highlightedNames.size > 0 && !isHighlighted;
                    const currentIndex = linkStaggerIndex++;

                    return (
                      <AnimatedElement
                        key={`link-${uid}-${l.source.data.name}-${l.target.data.name}`}
                        animate={animate}
                        element="path"
                        d={d}
                        fill="none"
                        stroke={link.stroke}
                        strokeWidth={link.strokeWidth}
                        strokeOpacity={isDimmed ? 0.2 : 1}
                        variants={linkVariants}
                        custom={currentIndex}
                      />
                    );
                  })}

                  {/* Nodes */}
                  {nodes.map((n, i) => {
                    const style = getNodeStyle(n.depth);
                    const lblStyle = getLabelStyle(n.depth);
                    const isHovered = hoveredKey === n.data.name;
                    const isHighlighted =
                      highlightedNames.size > 0 &&
                      highlightedNames.has(n.data.name);
                    const isDimmed =
                      highlightedNames.size > 0 && !isHighlighted;
                    const isLeaf = !n.children;

                    const labelDx = isLeaf ? 0 : 0;
                    const labelDy = isLeaf ? style.radius + 8 : -(style.radius + 6);
                    const textAnchor = isLeaf ? 'end' : 'middle';

                    return (
                      <Group key={`node-${uid}-${n.data.name}`}>
                        <AnimatedElement
                          animate={animate}
                          element="circle"
                          cx={n.x}
                          cy={n.y}
                          r={isHovered ? style.radius + 2 : style.radius}
                          fill={style.fill}
                          fillOpacity={isDimmed ? 0.25 : 1}
                          stroke={isHovered ? style.fill : 'none'}
                          strokeWidth={isHovered ? 2 : 0}
                          strokeOpacity={0.3}
                          variants={nodeVariants}
                          custom={i}
                          style={{
                            transformOrigin: `${n.x}px ${n.y}px`,
                            cursor: 'pointer',
                          }}
                          onMouseMove={(
                            e: React.MouseEvent<SVGCircleElement>,
                          ) => handleNodeMouseMove(e, n.data, n.depth)}
                          onMouseLeave={handleNodeMouseLeave}
                        />
                        <text
                          x={n.x + labelDx}
                          y={n.y + labelDy}
                          textAnchor={textAnchor}
                          dominantBaseline={isLeaf ? 'middle' : 'central'}
                          fill={lblStyle.fill}
                          fontSize={lblStyle.fontSize}
                          fontFamily={lblStyle.fontFamily}
                          fontWeight={lblStyle.fontWeight}
                          opacity={isDimmed ? 0.3 : 1}
                          pointerEvents="none"
                          {...(isLeaf ? { transform: `rotate(-50, ${n.x + labelDx}, ${n.y + labelDy})` } : {})}
                        >
                          {n.data.name}
                        </text>
                      </Group>
                    );
                  })}

                  {/* Annotations */}
                  {annotations && annotations.length > 0 && (() => {
                    const resolver: CoordinateResolver = {
                      coordSystem: 'hierarchy',
                      innerWidth,
                      innerHeight,
                      resolveX: (v) => {
                        const num = typeof v === 'number' ? v : parseFloat(v as string);
                        return isNaN(num) ? null : num * innerWidth;
                      },
                      resolveY: (v) => {
                        const num = typeof v === 'number' ? v : parseFloat(v as string);
                        return isNaN(num) ? null : num * innerHeight;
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
              );
            }}
          </Tree>
        </Group>
      </svg>
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.name}</div>
            <div>
              <strong>Depth:</strong> {data.depth}
            </div>
            <div>
              <strong>Children:</strong> {data.childCount}
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
