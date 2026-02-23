import React, { useMemo } from 'react';
import { scalePoint } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import {
  groupLabels,
  getNodeLabel,
  getNodeGroup,
  getLinkWeight,
  resolveData,
} from './ArcDiagram.data';
import type { ArcNode, ArcLink } from './ArcDiagram.data';
import { createArcDiagramStyles } from './ArcDiagram.styles';
import { createArcDiagramMotion, arcVariants as __arcVariants_default, nodeVariants as __nodeVariants_default } from './ArcDiagram.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

/* ------------------------------------------------------------------ */
/*  Tooltip data types                                                 */
/* ------------------------------------------------------------------ */

interface NodeTooltipData {
  kind: 'node';
  label: string;
  group: string;
  connections: number;
}

interface LinkTooltipData {
  kind: 'link';
  sourceLabel: string;
  targetLabel: string;
  weight: number;
}

type ArcTooltipData = NodeTooltipData | LinkTooltipData;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

/** Build a lookup: node id -> array of connected links */
function buildAdjacency(links: ArcLink[]) {
  const map = new Map<string, ArcLink[]>();
  for (const link of links) {
    if (!map.has(link.source)) map.set(link.source, []);
    if (!map.has(link.target)) map.set(link.target, []);
    map.get(link.source)!.push(link);
    map.get(link.target)!.push(link);
  }
  return map;
}

/** SVG path for a semicircular arc above the baseline between x0 and x1 */
function arcPath(x0: number, x1: number, y: number): string {
  const radius = Math.abs(x1 - x0) / 2;
  return `M ${x0},${y} A ${radius},${radius} 0 0,1 ${x1},${y}`;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function ArcDiagram({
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
    createStyles: createArcDiagramStyles,
    createMotion: createArcDiagramMotion,
    styleOverrides,
    motionOverrides,
  });
  const arcVariants = (motionResult?.arcVariants ?? __arcVariants_default) as typeof __arcVariants_default;
  const nodeVariants = (motionResult?.nodeVariants ?? __nodeVariants_default) as typeof __nodeVariants_default;

  const { arcNodes: __data, arcLinks: __links } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, groupColors, arc, node, label, baseline } = mergedStyles;

  // Node tooltip — tracks hovered node by string ID (also drives link highlighting)
  const nodeTooltip = useChartTooltip<ArcTooltipData, string>();
  // Link tooltip — tracks hovered link by string key
  const linkTooltip = useChartTooltip<ArcTooltipData, string>();

  /* ---- dimensions ---- */
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  /* ---- adjacency ---- */
  const adjacency = useMemo(() => buildAdjacency(__links), [__links]);

  /** Set of link keys connected to the hovered node */
  const hoveredNodeId = nodeTooltip.hoveredKey;
  const highlightedLinks = useMemo(() => {
    if (!hoveredNodeId) return new Set<string>();
    const connected = adjacency.get(hoveredNodeId) ?? [];
    return new Set(connected.map((l) => `${l.source}-${l.target}`));
  }, [hoveredNodeId, adjacency]);

  /* ---- node lookup ---- */
  const nodeMap = useMemo(() => {
    const m = new Map<string, ArcNode>();
    for (const n of __data) m.set(n.id, n);
    return m;
  }, [__data]);

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  /* ---- scales ---- */
  const xScale = scalePoint<string>({
    domain: __data.map((n) => n.id),
    range: [0, innerWidth],
    padding: 0.5,
  });

  /** Y position of the horizontal baseline */
  const baselineY = innerHeight * 0.75;

  /* ---- stroke width helper ---- */
  const weightToWidth = (w: number) => {
    const t = (w - 1) / 4;
    return arc.minStrokeWidth + t * (arc.maxStrokeWidth - arc.minStrokeWidth);
  };

  /* ---- annotation resolver ---- */
  const resolver: CoordinateResolver = {
    coordSystem: 'cartesian',
    innerWidth,
    innerHeight,
    resolveX: (v) => {
      if (typeof v === 'string') return xScale(v) ?? null;
      return null;
    },
    resolveY: () => baselineY,
  };

  /* ---- render ---- */
  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {/* Horizontal baseline */}
          <line
            x1={0}
            y1={baselineY}
            x2={innerWidth}
            y2={baselineY}
            stroke={baseline.stroke}
            strokeWidth={baseline.strokeWidth}
          />

          {/* Arcs */}
          {__links.map((link, i) => {
            const x0 = xScale(link.source) ?? 0;
            const x1 = xScale(link.target) ?? 0;
            const d = arcPath(
              Math.min(x0, x1),
              Math.max(x0, x1),
              baselineY,
            );
            const sourceNode = nodeMap.get(link.source);
            const color =
              sourceNode != null
                ? groupColors[getNodeGroup(sourceNode)] ?? groupColors[0]
                : groupColors[0];
            const linkKey = `${link.source}-${link.target}`;
            const isHighlighted =
              hoveredNodeId != null && highlightedLinks.has(linkKey);
            const isDimmed = hoveredNodeId != null && !isHighlighted;

            const strokeOpacity = isHighlighted
              ? arc.strokeOpacityHover
              : isDimmed
                ? arc.strokeOpacity * 0.3
                : arc.strokeOpacity;

            const srcLabel = sourceNode ? getNodeLabel(sourceNode) : link.source;
            const tgtNode = nodeMap.get(link.target);
            const tgtLabel = tgtNode ? getNodeLabel(tgtNode) : link.target;

            return (
              <AnimatedElement
                key={`arc-${uid}-${i}`}
                animate={animate}
                element="path"
                d={d}
                fill="none"
                stroke={color}
                strokeWidth={weightToWidth(getLinkWeight(link))}
                strokeOpacity={strokeOpacity}
                style={{ cursor: 'pointer', transition: 'stroke-opacity 0.2s ease' } as React.CSSProperties}
                variants={arcVariants}
                custom={i}
                onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                  linkTooltip.handleMouseMove(e, linkKey, {
                    kind: 'link',
                    sourceLabel: srcLabel,
                    targetLabel: tgtLabel,
                    weight: getLinkWeight(link),
                  })
                }
                onMouseLeave={linkTooltip.handleMouseLeave}
              />
            );
          })}

          {/* Nodes */}
          {__data.map((n, i) => {
            const cx = xScale(n.id) ?? 0;
            const color = groupColors[getNodeGroup(n)] ?? groupColors[0];
            const isHovered = hoveredNodeId === n.id;
            const connectionCount = (adjacency.get(n.id) ?? []).length;

            return (
              <AnimatedElement
                key={`node-${uid}-${i}`}
                animate={animate}
                element="circle"
                cx={cx}
                cy={baselineY}
                r={isHovered ? node.radius * 1.3 : node.radius}
                fill={color}
                stroke={node.stroke}
                strokeWidth={node.strokeWidth}
                style={{ cursor: 'pointer', transition: 'r 0.15s ease' } as React.CSSProperties}
                variants={nodeVariants}
                custom={i}
                onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                  nodeTooltip.handleMouseMove(e, n.id, {
                    kind: 'node',
                    label: getNodeLabel(n),
                    group: groupLabels[getNodeGroup(n)],
                    connections: connectionCount,
                  })
                }
                onMouseLeave={nodeTooltip.handleMouseLeave}
              />
            );
          })}

          {/* Labels */}
          {__data.map((n, i) => {
            const x = xScale(n.id) ?? 0;
            return (
              <text
                key={`label-${uid}-${i}`}
                x={x}
                y={baselineY + node.radius + 12}
                textAnchor="end"
                transform={`rotate(${label.rotation}, ${x}, ${baselineY + node.radius + 12})`}
                fill={
                  hoveredNodeId === n.id
                    ? tokens.colors.textPrimary
                    : label.fill
                }
                fontSize={label.fontSize}
                fontFamily={label.fontFamily}
                fontWeight={hoveredNodeId === n.id ? 600 : 400}
                style={{ transition: 'fill 0.15s ease, font-weight 0.15s ease' }}
              >
                {getNodeLabel(n)}
              </text>
            );
          })}

          {/* Annotations */}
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
        </Group>
      </svg>

      {/* Node tooltip */}
      <ChartTooltip
        {...nodeTooltip.tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => data.kind === 'node' ? (
          <div>
            <div style={{ fontWeight: 600 }}>{data.label}</div>
            <div style={{ color: tokens.colors.textSecondary }}>{data.group}</div>
            <div>{data.connections} connections</div>
          </div>
        ) : null}
      </ChartTooltip>

      {/* Link tooltip */}
      <ChartTooltip
        {...linkTooltip.tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => data.kind === 'link' ? (
          <div>
            <div style={{ fontWeight: 600 }}>
              {data.sourceLabel} → {data.targetLabel}
            </div>
            <div>{data.weight} collaborations</div>
          </div>
        ) : null}
      </ChartTooltip>
    </div>
  );
}
