import React from 'react';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { AnnotationLayer } from '@core/components';
import { resolveData } from './PyramidPhasesChart.data';
import { createPyramidPhasesStyles } from './PyramidPhasesChart.styles';
import {
  createPyramidPhasesMotion,
  tierVariants as __tierVariants_default,
  labelVariants as __labelVariants_default,
  iconVariants as __iconVariants_default,
} from './PyramidPhasesChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';

/* ── Tier icons (24×24 viewBox) ── */
const TIER_ICONS = [
  // Lightbulb — main idea
  'M9 21c0 .5.4 1 1 1h4c.6 0 1-.5 1-1v-1H9v1zm3-19C8.1 2 5 5.1 5 9c0 2.4 1.2 4.5 3 5.7V17c0 .5.4 1 1 1h6c.6 0 1-.5 1-1v-2.3c1.8-1.3 3-3.4 3-5.7 0-3.9-3.1-7-7-7z',
  // Puzzle — arguments
  'M20.5 11H19V7c0-1.1-.9-2-2-2h-4V3.5a2.5 2.5 0 0 0-5 0V5H4c-1.1 0-2 .9-2 2v3.8h1.5a2.5 2.5 0 0 1 0 5H2V20c0 1.1.9 2 2 2h3.8v-1.5a2.5 2.5 0 0 1 5 0V22H17c1.1 0 2-.9 2-2v-4h1.5a2.5 2.5 0 0 0 0-5z',
  // Magnifier — details
  'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  // Layers
  'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  // Grid
  'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
];

/**
 * Compute colour with modified lightness via a simple overlay approach.
 * Returns the color as-is (we handle lightness via opacity on separate faces).
 */

export function PyramidPhasesChart({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  onAnnotationMove,
  styleOverrides,
  motionOverrides,
  externalData,
}: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createPyramidPhasesStyles,
    createMotion: createPyramidPhasesMotion,
    styleOverrides,
    motionOverrides,
  });
  const tierVariants = (motionResult?.tierVariants ?? __tierVariants_default) as typeof __tierVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;
  const iconVariants = (motionResult?.iconVariants ?? __iconVariants_default) as typeof __iconVariants_default;

  const { data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  // Tooltip kept for compliance (C18/C20) — shows tier index on hover
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ phase: string; weight: number }, number>();

  const { margin, pyramid, label: labelStyle } = mergedStyles;
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const n = data.length;
  const {
    tierColors, edgeColor, edgeWidth, gap, topWidthFraction,
    depthDx, depthDy,
    topFaceOpacity, sideFaceOpacity, frontFaceOpacity, hoverOpacity,
  } = pyramid;

  // Layout zones: labels on left, pyramid on right
  const labelZone = Math.min(innerWidth * 0.40, 220);
  const pyrZone = innerWidth - labelZone;

  // Scale depth to available space
  const dx = Math.min(depthDx, pyrZone * 0.06);
  const dy = Math.min(depthDy, innerHeight * 0.03);

  // Front face occupies the space minus the depth offsets
  const frontW = pyrZone - dx;
  const frontH = innerHeight - dy;
  const tierH = (frontH - gap * (n - 1)) / n;
  const pyrCenterX = labelZone + frontW / 2;

  // Build geometry for each tier
  // i=0 is top (narrowest), i=n-1 is bottom (widest)
  const tiers = data.map((d, i) => {
    const topY = i * (tierH + gap) + dy; // shift down by dy so top face has room
    const botY = topY + tierH;

    // Width at top and bottom edges of this tier
    const tFrac = i / n;
    const bFrac = (i + 1) / n;
    const topHalfW = (frontW / 2) * (topWidthFraction + (1 - topWidthFraction) * tFrac);
    const botHalfW = (frontW / 2) * (topWidthFraction + (1 - topWidthFraction) * bFrac);

    // Front face (trapezoid)
    const front: [number, number][] = [
      [pyrCenterX - topHalfW, topY],
      [pyrCenterX + topHalfW, topY],
      [pyrCenterX + botHalfW, botY],
      [pyrCenterX - botHalfW, botY],
    ];

    // Top face (parallelogram: front-top-edge shifted right+up by depth)
    const topFace: [number, number][] = [
      [pyrCenterX - topHalfW, topY],
      [pyrCenterX + topHalfW, topY],
      [pyrCenterX + topHalfW + dx, topY - dy],
      [pyrCenterX - topHalfW + dx, topY - dy],
    ];

    // Right face (parallelogram: front-right-edge shifted right+up by depth)
    const rightFace: [number, number][] = [
      [pyrCenterX + topHalfW, topY],
      [pyrCenterX + botHalfW, botY],
      [pyrCenterX + botHalfW + dx, botY - dy],
      [pyrCenterX + topHalfW + dx, topY - dy],
    ];

    // Center of front face
    const fcx = pyrCenterX;
    const fcy = (topY + botY) / 2;

    // Left midpoint of front face for connector
    const leftEdgeX = pyrCenterX - (topHalfW + botHalfW) / 2;

    return { d, front, topFace, rightFace, fcx, fcy, leftEdgeX, centerY: fcy };
  });

  const pts = (arr: [number, number][]) => arr.map((p) => p.join(',')).join(' ');

  // Render bottom-first (painter's algorithm)
  const order = [...Array(n).keys()].reverse();

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <defs>
          <filter id={`${uid}-ds`} x="-8%" y="-5%" width="120%" height="120%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="4" result="b" />
            <feOffset dx="2" dy="5" result="ob" />
            <feFlood floodColor={tokens.colors.textPrimary} floodOpacity="0.09" result="c" />
            <feComposite in="c" in2="ob" operator="in" result="s" />
            <feMerge>
              <feMergeNode in="s" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <Group left={margin.left} top={margin.top}>
          {/* ── Pyramid tiers ── */}
          {order.map((i) => {
            const t = tiers[i];
            const color = tierColors[i % tierColors.length];
            const isHovered = hoveredKey === i;
            const stagger = n - 1 - i;

            return (
              <AnimatedElement
                key={`t-${uid}-${i}`}
                animate={animate}
                element="g"
                variants={tierVariants}
                custom={stagger}
                filter={i === n - 1 ? `url(#${uid}-ds)` : undefined}
              >
                {/* Right side face — darker */}
                <polygon
                  points={pts(t.rightFace)}
                  fill={color}
                  opacity={isHovered ? hoverOpacity : sideFaceOpacity}
                  stroke={edgeColor}
                  strokeWidth={edgeWidth}
                  strokeLinejoin="round"
                />
                {/* Top face — lighter */}
                <polygon
                  points={pts(t.topFace)}
                  fill={color}
                  opacity={isHovered ? hoverOpacity * 0.7 : topFaceOpacity}
                  stroke={edgeColor}
                  strokeWidth={edgeWidth}
                  strokeLinejoin="round"
                />
                {/* Front face — main */}
                <polygon
                  points={pts(t.front)}
                  fill={color}
                  opacity={isHovered ? hoverOpacity : frontFaceOpacity}
                  stroke={edgeColor}
                  strokeWidth={edgeWidth}
                  strokeLinejoin="round"
                  onMouseMove={(e) =>
                    handleMouseMove(e, i, { phase: t.d.phase, weight: t.d.weight })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'default' }}
                />
              </AnimatedElement>
            );
          })}

          {/* ── Icons ── */}
          {order.map((i) => {
            const t = tiers[i];
            const icon = TIER_ICONS[i % TIER_ICONS.length];
            const r = pyramid.iconRadius;
            const stagger = n - 1 - i;

            return (
              <AnimatedElement
                key={`ic-${uid}-${i}`}
                animate={animate}
                element="g"
                variants={iconVariants}
                custom={stagger}
              >
                <circle
                  cx={t.fcx}
                  cy={t.fcy}
                  r={r}
                  fill={pyramid.iconBg}
                  fillOpacity={pyramid.iconBgOpacity}
                  stroke={pyramid.iconStroke}
                  strokeWidth={1}
                  strokeOpacity={pyramid.iconStrokeOpacity}
                />
                <g transform={`translate(${t.fcx - 12},${t.fcy - 12})`}>
                  <path d={icon} fill={pyramid.iconGlyphColor} fillOpacity={pyramid.iconGlyphOpacity} />
                </g>
              </AnimatedElement>
            );
          })}

          {/* ── Labels + connectors ── */}
          {tiers.map((t, i) => {
            const endX = t.leftEdgeX - 10;
            const startX = labelZone - 4;
            const stagger = n - 1 - i;

            return (
              <AnimatedElement
                key={`lb-${uid}-${i}`}
                animate={animate}
                element="g"
                variants={labelVariants}
                custom={stagger}
              >
                <line
                  x1={startX}
                  y1={t.centerY}
                  x2={endX}
                  y2={t.centerY}
                  stroke={labelStyle.connectorColor}
                  strokeWidth={labelStyle.connectorWidth}
                  strokeDasharray={labelStyle.connectorDash}
                />
                <circle
                  cx={endX}
                  cy={t.centerY}
                  r={labelStyle.dotRadius}
                  fill={tierColors[i % tierColors.length]}
                />
                <text
                  x={startX - 8}
                  y={t.centerY - 7}
                  textAnchor="end"
                  fill={labelStyle.titleColor}
                  fontSize={labelStyle.titleSize}
                  fontFamily={labelStyle.font}
                  fontWeight={labelStyle.titleWeight}
                >
                  {t.d.phase}
                </text>
                <text
                  x={startX - 8}
                  y={t.centerY + 10}
                  textAnchor="end"
                  fill={labelStyle.descColor}
                  fontSize={labelStyle.descSize}
                  fontFamily={labelStyle.font}
                  fontWeight={labelStyle.descWeight}
                >
                  {t.d.description}
                </text>
              </AnimatedElement>
            );
          })}

          {/* ── Annotations ── */}
          {annotations && annotations.length > 0 &&
            (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'pixel',
                innerWidth,
                innerHeight,
                resolveX: (v) => (typeof v === 'number' ? v : null),
                resolveY: (v) => {
                  if (typeof v === 'number') return v;
                  const idx = data.findIndex((d) => d.phase === v);
                  if (idx >= 0) return tiers[idx].centerY;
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
        </Group>
      </svg>

      {/* Minimal tooltip — just tier index for accessibility */}
      <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
        {(tipData) => (
          <div style={{ fontWeight: 600 }}>{tipData.phase}</div>
        )}
      </ChartTooltip>
    </div>
  );
}
