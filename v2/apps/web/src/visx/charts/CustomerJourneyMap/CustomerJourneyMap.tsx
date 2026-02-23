import React, { useMemo } from 'react';
import { Group } from '@visx/group';
import { motion } from 'framer-motion';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { computeJourneyLayout, resolveData } from './CustomerJourneyMap.data';
import type { PositionedJourneyLink } from './CustomerJourneyMap.data';
import { createCustomerJourneyStyles } from './CustomerJourneyMap.styles';
import { createCustomerJourneyMotion, nodeVariants as __nodeVariants_default, linkVariants as __linkVariants_default } from './CustomerJourneyMap.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useChartInView } from '@core/motion';

interface NodeTooltipData {
  kind: 'node';
  label: string;
  totalValue: number;
  stage: number;
}

interface LinkTooltipData {
  kind: 'link';
  sourceLabel: string;
  targetLabel: string;
  value: number;
}

type JourneyTooltipData = NodeTooltipData | LinkTooltipData;

function formatValue(value: number): string {
  return value.toLocaleString();
}

export function CustomerJourneyMap({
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
    createStyles: createCustomerJourneyStyles,
    createMotion: createCustomerJourneyMotion,
    styleOverrides,
    motionOverrides,
  });
  const inView = useChartInView();
  const nodeVariants = (motionResult?.nodeVariants ?? __nodeVariants_default) as typeof __nodeVariants_default;
  const linkVariants = (motionResult?.linkVariants ?? __linkVariants_default) as typeof __linkVariants_default;

  const journeyData = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, nodeColors, link: linkStyle, label, valueLabel, nodeWidth, nodePadding } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<JourneyTooltipData, string>();
  const [hoveredLinkKey, setHoveredLinkKey] = React.useState<string | null>(null);

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const layout = useMemo(() => {
    if (innerWidth <= 0 || innerHeight <= 0) return null;
    return computeJourneyLayout(
      journeyData.nodes,
      journeyData.links,
      innerWidth,
      innerHeight,
      nodeColors as unknown as string[],
      nodeWidth,
      nodePadding,
    );
  }, [journeyData, innerWidth, innerHeight, nodeColors, nodeWidth, nodePadding]);

  const connectedLinkKeys = useMemo(() => {
    if (!hoveredKey || !layout) return new Set<string>();
    const keys = new Set<string>();
    for (const lnk of layout.links) {
      if (lnk.source === hoveredKey || lnk.target === hoveredKey) {
        keys.add(`${lnk.source}->${lnk.target}`);
      }
    }
    return keys;
  }, [hoveredKey, layout]);

  if (innerWidth <= 0 || innerHeight <= 0 || !layout) return null;

  const maxStage = Math.max(...layout.nodes.map(n => n.stage));

  const handleLinkMouseMove = (event: React.MouseEvent<SVGPathElement>, lnk: PositionedJourneyLink) => {
    const key = `${lnk.source}->${lnk.target}`;
    setHoveredLinkKey(key);
    handleMouseMove(event as unknown as React.MouseEvent, key, {
      kind: 'link',
      sourceLabel: lnk.sourceNode.label,
      targetLabel: lnk.targetNode.label,
      value: lnk.value,
    });
  };

  const handleLinkMouseLeave = () => {
    setHoveredLinkKey(null);
    handleMouseLeave();
  };

  function getLinkOpacity(lnk: PositionedJourneyLink): number {
    const key = `${lnk.source}->${lnk.target}`;
    if (hoveredLinkKey === key || connectedLinkKeys.has(key)) return 0.55;
    if (hoveredKey && !connectedLinkKeys.has(key)) return 0.08;
    return linkStyle.fillOpacity;
  }

  // Compute entry total for drop-off percentages
  const entryTotal = layout.nodes
    .filter(n => n.stage === 0)
    .reduce((s, n) => s + n.totalValue, 0);

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {/* Links */}
          {layout.links.map(lnk => {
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
                custom={lnk.sourceNode.stage}
                style={{ cursor: 'pointer' }}
                transition={{ duration: 0.2 }}
                onMouseMove={(e: React.MouseEvent<SVGPathElement>) => handleLinkMouseMove(e, lnk)}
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
                onMouseMove={(e: React.MouseEvent<SVGPathElement>) => handleLinkMouseMove(e, lnk)}
                onMouseLeave={handleLinkMouseLeave}
              />
            );
          })}

          {/* Nodes */}
          {layout.nodes.map(node => {
            const isHovered = hoveredKey === node.id;
            const pct = entryTotal > 0 ? Math.round((node.totalValue / entryTotal) * 100) : 0;

            return (
              <g key={`node-${uid}-${node.id}`}>
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={node.x}
                  y={node.y}
                  width={node.width}
                  height={node.height}
                  rx={mergedStyles.node.rx}
                  fill={node.color}
                  stroke={mergedStyles.node.stroke}
                  strokeWidth={isHovered ? mergedStyles.node.strokeWidth + 1 : mergedStyles.node.strokeWidth}
                  fillOpacity={isHovered ? 1 : 0.9}
                  variants={nodeVariants}
                  custom={node.stage}
                  style={{ transformOrigin: `${node.x}px ${node.y + node.height / 2}px`, cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, node.id, { kind: 'node', label: node.label, totalValue: node.totalValue, stage: node.stage })
                  }
                  onMouseLeave={handleMouseLeave}
                />
                {/* Label */}
                <text
                  x={node.stage === 0 ? node.x - 6 : node.stage === maxStage ? node.x + node.width + 6 : node.x + node.width / 2}
                  y={node.y + node.height / 2 - 6}
                  textAnchor={node.stage === 0 ? 'end' : node.stage === maxStage ? 'start' : 'middle'}
                  dominantBaseline="central"
                  fill={label.fill}
                  fontSize={label.fontSize}
                  fontFamily={label.fontFamily}
                  fontWeight={label.fontWeight}
                  pointerEvents="none"
                >
                  {node.label}
                </text>
                {/* Value */}
                <text
                  x={node.stage === 0 ? node.x - 6 : node.stage === maxStage ? node.x + node.width + 6 : node.x + node.width / 2}
                  y={node.y + node.height / 2 + 8}
                  textAnchor={node.stage === 0 ? 'end' : node.stage === maxStage ? 'start' : 'middle'}
                  dominantBaseline="central"
                  fill={valueLabel.fill}
                  fontSize={valueLabel.fontSize}
                  pointerEvents="none"
                >
                  {formatValue(node.totalValue)} ({pct}%)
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
                  const node = layout.nodes.find(n => n.id === v || n.label === v);
                  return node ? node.x + node.width / 2 : null;
                }
                return typeof v === 'number' ? v * innerWidth : null;
              },
              resolveY: (v) => {
                if (typeof v === 'string') {
                  const node = layout.nodes.find(n => n.id === v || n.label === v);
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

      <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
        {(data) =>
          data.kind === 'node' ? (
            <div>
              <div style={{ fontWeight: 600 }}>{data.label}</div>
              <div>{formatValue(data.totalValue)} users</div>
              <div style={{ fontSize: 11, color: tokens.colors.textMuted }}>
                Stage {data.stage + 1} · {entryTotal > 0 ? Math.round((data.totalValue / entryTotal) * 100) : 0}% of entry
              </div>
            </div>
          ) : (
            <div>
              <div style={{ fontWeight: 600 }}>{data.sourceLabel} → {data.targetLabel}</div>
              <div>{formatValue(data.value)} users</div>
            </div>
          )
        }
      </ChartTooltip>
    </div>
  );
}
