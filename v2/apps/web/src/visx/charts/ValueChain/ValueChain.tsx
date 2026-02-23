import React from 'react';
import { Group } from '@visx/group';
import { resolveData } from './ValueChain.data';
import { createValueChainStyles } from './ValueChain.styles';
import { createValueChainMotion, chevronVariants as __chevronVariants_default, supportVariants as __supportVariants_default, labelVariants as __labelVariants_default, marginVariants as __marginVariants_default } from './ValueChain.motion';
import type { ActivityDatum } from './ValueChain.data';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';

interface ValueChainTooltipData {
  name: string;
  value: number;
  type: 'primary' | 'support';
}

/**
 * Build a chevron SVG path.
 * Shape: rectangle with an arrow-point on the right edge (and notch on the left
 * for all chevrons after the first).
 */
function chevronPath(
  x: number,
  y: number,
  w: number,
  h: number,
  arrow: number,
  isFirst: boolean,
): string {
  if (isFirst) {
    return [
      `M ${x},${y}`,
      `L ${x + w - arrow},${y}`,
      `L ${x + w},${y + h / 2}`,
      `L ${x + w - arrow},${y + h}`,
      `L ${x},${y + h}`,
      'Z',
    ].join(' ');
  }
  return [
    `M ${x},${y}`,
    `L ${x + w - arrow},${y}`,
    `L ${x + w},${y + h / 2}`,
    `L ${x + w - arrow},${y + h}`,
    `L ${x},${y + h}`,
    `L ${x + arrow},${y + h / 2}`,
    'Z',
  ].join(' ');
}

export function ValueChain({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createValueChainStyles,
    createMotion: createValueChainMotion,
    styleOverrides,
    motionOverrides,
  });

  const { primaryActivities, supportActivities } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const chevronVariants = (motionResult?.chevronVariants ?? __chevronVariants_default) as import('framer-motion').Variants;
  const supportVariants = (motionResult?.supportVariants ?? __supportVariants_default) as import('framer-motion').Variants;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as import('framer-motion').Variants;
  const marginVariants = (motionResult?.marginVariants ?? __marginVariants_default) as import('framer-motion').Variants;

  const {
    margin,
    chevronColors,
    supportFill,
    supportFillOpacity,
    primaryLabel,
    primaryValue,
    supportLabel,
    supportValue,
    marginLabel,
    marginArrow,
    gap,
  } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } = useChartTooltip<ValueChainTooltipData, string>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;
  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Layout constants
  const marginColumnWidth = 48; // space for the "Margin" label/arrow on the right
  const chartWidth = innerWidth - marginColumnWidth;

  if (chartWidth <= 0) return null;

  const supportZoneHeight = innerHeight * 0.50; // top 50%
  const primaryZoneHeight = innerHeight * 0.40;  // bottom 40%
  const zoneGap = innerHeight * 0.10;             // 10% gap between zones

  // --- Support bars ---
  const numSupport = supportActivities.length;
  const supportBarHeight =
    (supportZoneHeight - (numSupport - 1) * gap) / numSupport;

  // --- Primary chevrons ---
  const numPrimary = primaryActivities.length;
  const chevronWidth = (chartWidth - (numPrimary - 1) * gap) / numPrimary;

  if (supportBarHeight <= 0 || chevronWidth <= 0) return null;

  const chevronHeight = primaryZoneHeight;
  const arrowSize = Math.min(chevronWidth * 0.15, 18);
  const primaryY = supportZoneHeight + zoneGap;

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {/* Support activity bars (top zone) */}
          {supportActivities.map((activity, i) => {
            const barY = i * (supportBarHeight + gap);
            const isHovered = hoveredKey === activity.name;

            return (
              <g key={`support-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={0}
                  y={barY}
                  width={chartWidth}
                  height={supportBarHeight}
                  rx={3}
                  fill={supportFill}
                  fillOpacity={isHovered ? supportFillOpacity + 0.1 : supportFillOpacity}
                  variants={supportVariants}
                  custom={i}
                  style={{ cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, activity.name, { name: activity.name.replace(/\n/g, ' '), value: activity.value, type: activity.type })
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Support label */}
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={12}
                  y={barY + supportBarHeight / 2 - 6}
                  dominantBaseline="central"
                  fontSize={supportLabel.fontSize}
                  fontFamily={supportLabel.fontFamily}
                  fill={supportLabel.fill}
                  fontWeight={supportLabel.fontWeight}
                  style={{ pointerEvents: 'none' }}
                  variants={labelVariants}
                  custom={i}
                >
                  {activity.name}
                </AnimatedElement>

                {/* Support value */}
                <text
                  x={12}
                  y={barY + supportBarHeight / 2 + 8}
                  dominantBaseline="central"
                  fontSize={supportValue.fontSize}
                  fontFamily={supportValue.fontFamily}
                  fill={supportValue.fill}
                  fontWeight={supportValue.fontWeight}
                  style={{ pointerEvents: 'none' }}
                >
                  {activity.value}%
                </text>
              </g>
            );
          })}

          {/* Primary activity chevrons (bottom zone) */}
          {primaryActivities.map((activity, i) => {
            const cx = i * (chevronWidth + gap);
            const isHovered = hoveredKey === activity.name;
            const fillColor = chevronColors[i % chevronColors.length];
            const pathD = chevronPath(
              cx,
              primaryY,
              chevronWidth,
              chevronHeight,
              arrowSize,
              i === 0,
            );

            // Multi-line label support
            const labelLines = activity.name.split('\n');

            return (
              <g key={`primary-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="path"
                  d={pathD}
                  fill={fillColor}
                  fillOpacity={isHovered ? 1 : 0.9}
                  variants={chevronVariants}
                  custom={i}
                  style={{ cursor: 'pointer', transformOrigin: `${cx}px ${primaryY + chevronHeight / 2}px` }}
                  onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                    handleMouseMove(e, activity.name, { name: activity.name.replace(/\n/g, ' '), value: activity.value, type: activity.type })
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Primary label (multi-line) */}
                {labelLines.map((line, li) => {
                  const textX = cx + (i === 0 ? chevronWidth / 2 : (chevronWidth + arrowSize) / 2);
                  const textY =
                    primaryY +
                    chevronHeight / 2 -
                    ((labelLines.length - 1) * 14) / 2 +
                    li * 14 -
                    6;

                  return (
                    <AnimatedElement
                      key={`pLabel-${uid}-${i}-${li}`}
                      animate={animate}
                      element="text"
                      x={textX}
                      y={textY}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={primaryLabel.fontSize}
                      fontFamily={primaryLabel.fontFamily}
                      fill={primaryLabel.fill}
                      fontWeight={primaryLabel.fontWeight}
                      style={{ pointerEvents: 'none' }}
                      variants={labelVariants}
                      custom={i}
                    >
                      {line}
                    </AnimatedElement>
                  );
                })}

                {/* Primary value */}
                <text
                  x={cx + (i === 0 ? chevronWidth / 2 : (chevronWidth + arrowSize) / 2)}
                  y={primaryY + chevronHeight / 2 + ((labelLines.length - 1) * 14) / 2 + 12}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={primaryValue.fontSize}
                  fontFamily={primaryValue.fontFamily}
                  fill={primaryValue.fill}
                  fontWeight={primaryValue.fontWeight}
                  opacity={primaryValue.opacity}
                  style={{ pointerEvents: 'none' }}
                >
                  {activity.value}%
                </text>
              </g>
            );
          })}

          {/* Margin arrow + label on the right */}
          <AnimatedElement
            animate={animate}
            element="g"
            variants={marginVariants}
          >
            {/* Vertical arrow line */}
            <line
              x1={chartWidth + marginColumnWidth / 2}
              y1={8}
              x2={chartWidth + marginColumnWidth / 2}
              y2={innerHeight - 8}
              stroke={marginArrow.stroke}
              strokeWidth={marginArrow.strokeWidth}
              markerEnd={`url(#margin-arrow-${uid})`}
            />
            {/* Arrow marker definition */}
            <defs>
              <marker
                id={`margin-arrow-${uid}`}
                viewBox="0 0 10 10"
                refX="5"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 Z" fill={marginArrow.stroke} />
              </marker>
            </defs>

            {/* Margin label with white background */}
            <g transform={`rotate(-90, ${chartWidth + marginColumnWidth / 2}, ${innerHeight / 2})`}>
              <rect
                x={chartWidth + marginColumnWidth / 2 - 26}
                y={innerHeight / 2 - 10}
                width={52}
                height={20}
                rx={3}
                fill={tokens.colors.surface}
              />
              <text
                x={chartWidth + marginColumnWidth / 2}
                y={innerHeight / 2}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={marginLabel.fontSize}
                fontFamily={marginLabel.fontFamily}
                fill={marginLabel.fill}
                fontWeight={marginLabel.fontWeight}
              >
                Margin
              </text>
            </g>
          </AnimatedElement>

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => (typeof v === 'number' ? v : null),
              resolveY: (v) => v,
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
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.name}</div>
            <div>Value: {data.value}%</div>
            <div>Type: {data.type === 'primary' ? 'Primary Activity' : 'Support Activity'}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
