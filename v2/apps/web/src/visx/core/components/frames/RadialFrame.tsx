import React from 'react';
import { Group } from '@visx/group';

export interface RadialContext {
  /** Center X relative to SVG (for absolute-coord charts) */
  centerX: number;
  /** Center Y relative to SVG */
  centerY: number;
  /** Computed radius: Math.min(innerW, innerH) / 2 */
  radius: number;
  /** Width after padding subtraction */
  innerWidth: number;
  /** Height after padding subtraction */
  innerHeight: number;
}

export interface RadialFrameProps {
  width: number;
  height: number;
  /** Subtracted from each side before radius calc (default 0) */
  padding?: number;
  /** Vertical center ratio — 0.5 = dead center, 0.65 = lower (e.g. Gauge). Default 0.5 */
  centerYRatio?: number;
  /** Ref forwarded to the <svg> element */
  svgRef?: React.Ref<SVGSVGElement>;
  /** Render-prop receives RadialContext, or plain ReactNode */
  children: React.ReactNode | ((ctx: RadialContext) => React.ReactNode);
}

export function RadialFrame({
  width,
  height,
  padding = 0,
  centerYRatio = 0.5,
  svgRef,
  children,
}: RadialFrameProps) {
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;
  const radius = Math.min(innerWidth, innerHeight) / 2;
  const centerX = width / 2;
  const centerY = height * centerYRatio;

  if (innerWidth <= 0 || innerHeight <= 0 || radius <= 0) return null;

  const ctx: RadialContext = { centerX, centerY, radius, innerWidth, innerHeight };

  return (
    <svg ref={svgRef} width={width} height={height} style={{ overflow: 'visible' }}>
      <Group top={centerY} left={centerX}>
        {typeof children === 'function' ? children(ctx) : children}
      </Group>
    </svg>
  );
}
