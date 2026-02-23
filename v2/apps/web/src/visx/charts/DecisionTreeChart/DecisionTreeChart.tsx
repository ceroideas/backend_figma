import React from 'react';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData } from './DecisionTreeChart.data';
import type { TreeNode } from './DecisionTreeChart.data';
import { createDecisionTreeStyles } from './DecisionTreeChart.styles';
import { createDecisionTreeChartMotion, nodeVariants as __nodeVariants_default, linkVariants as __linkVariants_default, labelVariants as __labelVariants_default } from './DecisionTreeChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import type { Variants } from 'framer-motion';

function outcomeColor(
  value: number | undefined,
  colors: { positive: string; neutral: string; negative: string },
): string {
  if (value === undefined) return colors.neutral;
  if (value > 0) return colors.positive;
  if (value < 0) return colors.negative;
  return colors.neutral;
}

export function DecisionTreeChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createDecisionTreeStyles,
    createMotion: createDecisionTreeChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const nodeVariants = (motionResult?.nodeVariants ?? __nodeVariants_default) as Variants;
  const linkVariants = (motionResult?.linkVariants ?? __linkVariants_default) as Variants;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as Variants;

  const { decisionTreeNodes: __data, decisionTreeLinks, nodeById } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ label: string; type: string; value?: number; ev?: number }, string>();

  const { margin, decision, chance, outcome, outcomeColors, link, nodeLabel, branchLabel, probabilityLabel, evLabel } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const px = (nx: number) => nx * innerWidth;
  const py = (ny: number) => ny * innerHeight;

  /** Render a node shape based on its type */
  const renderNode = (node: TreeNode, index: number) => {
    const x = px(node.nx);
    const y = py(node.ny);

    const nodeTooltipData = { label: node.label, type: node.type, value: node.value, ev: node.ev };

    if (node.type === 'decision') {
      const half = decision.size;
      const points = `${x},${y - half} ${x + half},${y} ${x},${y + half} ${x - half},${y}`;
      return (
        <g key={`node-${uid}-${node.id}`}
          onMouseMove={(e: React.MouseEvent) => handleMouseMove(e, node.id, nodeTooltipData)}
          onMouseLeave={handleMouseLeave}
          style={{ cursor: 'pointer' }}>
          <AnimatedElement
            animate={animate}
            element="polygon"
            points={points}
            fill={decision.fill}
            fillOpacity={decision.fillOpacity}
            stroke={decision.stroke}
            strokeWidth={decision.strokeWidth}
            variants={nodeVariants}
            custom={index}
          />
          <AnimatedElement
            animate={animate}
            element="text"
            x={x}
            y={y + 4}
            textAnchor="middle"
            fill={nodeLabel.fill}
            fontSize={nodeLabel.fontSize}
            fontFamily={nodeLabel.fontFamily}
            fontWeight={nodeLabel.fontWeight}
            variants={labelVariants}
            custom={index}
          >
            {node.label}
          </AnimatedElement>
          {node.ev !== undefined && (
            <AnimatedElement
              animate={animate}
              element="text"
              x={x}
              y={y - half - 8}
              textAnchor="middle"
              fill={evLabel.fill}
              fontSize={evLabel.fontSize}
              fontFamily={evLabel.fontFamily}
              fontWeight={evLabel.fontWeight}
              variants={labelVariants}
              custom={index + __data.length}
            >
              EV: ${node.ev}M
            </AnimatedElement>
          )}
        </g>
      );
    }

    if (node.type === 'chance') {
      return (
        <g key={`node-${uid}-${node.id}`}
          onMouseMove={(e: React.MouseEvent) => handleMouseMove(e, node.id, nodeTooltipData)}
          onMouseLeave={handleMouseLeave}
          style={{ cursor: 'pointer' }}>
          <AnimatedElement
            animate={animate}
            element="circle"
            cx={x}
            cy={y}
            r={chance.r}
            fill={chance.fill}
            fillOpacity={chance.fillOpacity}
            stroke={chance.stroke}
            strokeWidth={chance.strokeWidth}
            variants={nodeVariants}
            custom={index}
          />
          {node.label.split('\n').map((line, li) => (
            <AnimatedElement
              key={`chancelabel-${uid}-${node.id}-${li}`}
              animate={animate}
              element="text"
              x={x}
              y={y + (li - 0.5) * 12 + 4}
              textAnchor="middle"
              fill={nodeLabel.fill}
              fontSize={9}
              fontFamily={nodeLabel.fontFamily}
              fontWeight={nodeLabel.fontWeight}
              variants={labelVariants}
              custom={index}
            >
              {line}
            </AnimatedElement>
          ))}
          {node.ev !== undefined && (
            <AnimatedElement
              animate={animate}
              element="text"
              x={x}
              y={y - chance.r - 8}
              textAnchor="middle"
              fill={evLabel.fill}
              fontSize={evLabel.fontSize}
              fontFamily={evLabel.fontFamily}
              fontWeight={evLabel.fontWeight}
              variants={labelVariants}
              custom={index + __data.length}
            >
              EV: ${node.ev}M
            </AnimatedElement>
          )}
        </g>
      );
    }

    // Outcome node: rounded rect
    const color = outcomeColor(node.value, outcomeColors);
    const rx = outcome.rx;
    const ow = outcome.width;
    const oh = outcome.height;

    return (
      <g key={`node-${uid}-${node.id}`}
        onMouseMove={(e: React.MouseEvent) => handleMouseMove(e, node.id, nodeTooltipData)}
        onMouseLeave={handleMouseLeave}
        style={{ cursor: 'pointer' }}>
        <AnimatedElement
          animate={animate}
          element="rect"
          x={x - ow / 2}
          y={y - oh / 2}
          width={ow}
          height={oh}
          rx={rx}
          fill={color}
          fillOpacity={0.12}
          stroke={color}
          strokeWidth={outcome.strokeWidth}
          variants={nodeVariants}
          custom={index}
        />
        <AnimatedElement
          animate={animate}
          element="text"
          x={x}
          y={y + 4}
          textAnchor="middle"
          fill={color}
          fontSize={nodeLabel.fontSize}
          fontFamily={nodeLabel.fontFamily}
          fontWeight={nodeLabel.fontWeight}
          variants={labelVariants}
          custom={index}
        >
          {node.label}
        </AnimatedElement>
      </g>
    );
  };

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {/* Links */}
          {decisionTreeLinks.map((lk, i) => {
            const source = nodeById.get(lk.sourceId)!;
            const target = nodeById.get(lk.targetId)!;
            const sx = px(source.nx);
            const sy = py(source.ny);
            const tx = px(target.nx);
            const ty = py(target.ny);
            const midX = (sx + tx) / 2;
            const d = `M${sx},${sy} C${midX},${sy} ${midX},${ty} ${tx},${ty}`;

            const lx = (sx + tx) / 2;
            const ly = (sy + ty) / 2 - 10;

            return (
              <g key={`link-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="path"
                  d={d}
                  fill="none"
                  stroke={link.stroke}
                  strokeWidth={link.strokeWidth}
                  variants={linkVariants}
                  custom={i}
                  style={{ opacity: link.opacity }}
                  opacity={animate ? undefined : link.opacity}
                />
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={lx}
                  y={ly}
                  textAnchor="middle"
                  fill={branchLabel.fill}
                  fontSize={branchLabel.fontSize}
                  fontFamily={branchLabel.fontFamily}
                  fontWeight={branchLabel.fontWeight}
                  variants={labelVariants}
                  custom={i}
                >
                  {lk.label}
                </AnimatedElement>
                {lk.probability && (
                  <AnimatedElement
                    animate={animate}
                    element="text"
                    x={lx}
                    y={ly + 14}
                    textAnchor="middle"
                    fill={probabilityLabel.fill}
                    fontSize={probabilityLabel.fontSize}
                    fontFamily={probabilityLabel.fontFamily}
                    fontWeight={probabilityLabel.fontWeight}
                    variants={labelVariants}
                    custom={i + decisionTreeLinks.length}
                  >
                    ({lk.probability})
                  </AnimatedElement>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {__data.map((node, i) => renderNode(node, i))}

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
      </svg>
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
            <div>Type: {data.type}</div>
            {data.value !== undefined && <div>Value: ${data.value}M</div>}
            {data.ev !== undefined && <div>EV: ${data.ev}M</div>}
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
