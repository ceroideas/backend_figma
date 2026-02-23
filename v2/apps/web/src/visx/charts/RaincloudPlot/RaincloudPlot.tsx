import React, { useId } from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { motion } from 'framer-motion';
import { CartesianFrame } from '@core/components';
import {
  resolveData,
  computeDensity,
} from './RaincloudPlot.data';
import { createRaincloudStyles } from './RaincloudPlot.styles';
import { createRaincloudPlotMotion, densityVariants as __densityVariants_default, boxVariants as __boxVariants_default, stripDotVariants as __stripDotVariants_default } from './RaincloudPlot.motion';
import type { ChartProps, ExportRow } from '@core/types';
import { useTheme } from '@core/theme';
import { deepMerge } from '@core/utils';
import { useChartInView } from '@core/motion';

/** Seeded pseudo-random for deterministic jitter */
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 49297;
  return x - Math.floor(x);
}

export function RaincloudPlot({ width, height, animate = true, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, chartTheme } = useTheme();
  const __styles = React.useMemo(() => createRaincloudStyles(tokens, chartTheme), [tokens, chartTheme]);
  const styles = styleOverrides ? deepMerge(__styles, styleOverrides) : __styles;
  const uid = useId();
  const __motionResult = React.useMemo(
    () => motionOverrides ? createRaincloudPlotMotion(motionOverrides as Record<string, unknown>) : null,
    [motionOverrides],
  );
  const inView = useChartInView();
  const densityVariants = __motionResult?.densityVariants ?? __densityVariants_default;
  const boxVariants = __motionResult?.boxVariants ?? __boxVariants_default;
  const stripDotVariants = __motionResult?.stripDotVariants ?? __stripDotVariants_default;
  const { raincloudStats, valueDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, groupColors, density, box, strip } = styles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const groupNames = raincloudStats.map((s) => s.name);

  const xScale = scaleLinear({
    domain: valueDomain,
    range: [0, innerWidth],
    nice: true,
  });

  const yScale = scaleBand({
    domain: groupNames,
    range: [0, innerHeight],
    padding: 0.25,
  });

  const bandHeight = yScale.bandwidth();

  let globalDotIndex = 0;

  return (
    <div style={{ position: 'relative' }}>
      <CartesianFrame
        width={width} height={height} margin={margin}
        xScale={xScale} yScale={yScale}
        axis={axis} grid={grid}
        useSmartAxis
        showGridColumns
        numTicksX={6}
      >
          {raincloudStats.map((stats, groupIdx) => {
            const color = groupColors[groupIdx % groupColors.length];
            const bandY = yScale(stats.name) ?? 0;
            const densityCenter = bandY + bandHeight * 0.35;
            const boxCenter = bandY + bandHeight * 0.65;
            const stripCenter = bandY + bandHeight * 0.85;

            // Compute density curve for half-violin
            const densityPoints = computeDensity(stats.values, 3, 50);
            const maxDensity = Math.max(...densityPoints.map((p) => p.y));
            const densityHeight = bandHeight * 0.45;

            // Build half-violin path (flat bottom, density curve on top)
            const pathPoints = densityPoints.map((p) => {
              const px = xScale(p.x) ?? 0;
              const py = densityCenter - (p.y / maxDensity) * densityHeight;
              return `${px},${py}`;
            });
            const baselinePoints = densityPoints
              .slice()
              .reverse()
              .map((p) => {
                const px = xScale(p.x) ?? 0;
                return `${px},${densityCenter}`;
              });
            const violinPath = `M${pathPoints.join(' L')} L${baselinePoints.join(' L')} Z`;

            // Box plot positions
            const q1x = xScale(stats.q1) ?? 0;
            const medianX = xScale(stats.median) ?? 0;
            const q3x = xScale(stats.q3) ?? 0;
            const minX = xScale(stats.min) ?? 0;
            const maxX = xScale(stats.max) ?? 0;

            return (
              <g key={`raincloud-${uid}-${groupIdx}`}>
                {/* Half-violin density */}
                {animate ? (
                  <motion.path
                    d={violinPath}
                    fill={color}
                    fillOpacity={density.opacity}
                    stroke={color}
                    strokeWidth={density.strokeWidth}
                    variants={densityVariants}
                    initial="hidden"
                    animate={inView ? 'visible' : 'hidden'}
                    custom={groupIdx}
                  />
                ) : (
                  <path
                    d={violinPath}
                    fill={color}
                    fillOpacity={density.opacity}
                    stroke={color}
                    strokeWidth={density.strokeWidth}
                  />
                )}

                {/* Box: whisker line */}
                {animate ? (
                  <motion.line
                    x1={minX}
                    y1={boxCenter}
                    x2={maxX}
                    y2={boxCenter}
                    stroke={color}
                    strokeWidth={box.whiskerWidth}
                    variants={boxVariants}
                    initial="hidden"
                    animate={inView ? 'visible' : 'hidden'}
                    custom={groupIdx}
                  />
                ) : (
                  <line
                    x1={minX}
                    y1={boxCenter}
                    x2={maxX}
                    y2={boxCenter}
                    stroke={color}
                    strokeWidth={box.whiskerWidth}
                  />
                )}

                {/* Box: IQR rectangle */}
                {animate ? (
                  <motion.rect
                    x={q1x}
                    y={boxCenter - box.height / 2}
                    width={q3x - q1x}
                    height={box.height}
                    fill={color}
                    fillOpacity={0.5}
                    stroke={color}
                    strokeWidth={box.strokeWidth}
                    rx={2}
                    variants={boxVariants}
                    initial="hidden"
                    animate={inView ? 'visible' : 'hidden'}
                    custom={groupIdx}
                  />
                ) : (
                  <rect
                    x={q1x}
                    y={boxCenter - box.height / 2}
                    width={q3x - q1x}
                    height={box.height}
                    fill={color}
                    fillOpacity={0.5}
                    stroke={color}
                    strokeWidth={box.strokeWidth}
                    rx={2}
                  />
                )}

                {/* Box: median line */}
                <line
                  x1={medianX}
                  y1={boxCenter - box.height / 2}
                  x2={medianX}
                  y2={boxCenter + box.height / 2}
                  stroke={color}
                  strokeWidth={box.medianStrokeWidth}
                />

                {/* Strip dots with jitter */}
                {stats.values.map((val, dotIdx) => {
                  const cx = xScale(val) ?? 0;
                  const jitter = (seededRandom(groupIdx * 100 + dotIdx) - 0.5) * strip.jitterRange;
                  const cy = stripCenter + jitter;
                  const currentGlobalIdx = globalDotIndex++;

                  return animate ? (
                    <motion.circle
                      key={`strip-${uid}-${groupIdx}-${dotIdx}`}
                      cx={cx}
                      cy={cy}
                      r={strip.radius}
                      fill={color}
                      fillOpacity={strip.opacity}
                      variants={stripDotVariants}
                      initial="hidden"
                      animate={inView ? 'visible' : 'hidden'}
                      custom={currentGlobalIdx}
                    />
                  ) : (
                    <circle
                      key={`strip-${uid}-${groupIdx}-${dotIdx}`}
                      cx={cx}
                      cy={cy}
                      r={strip.radius}
                      fill={color}
                      fillOpacity={strip.opacity}
                    />
                  );
                })}
              </g>
            );
          })}

      </CartesianFrame>
    </div>
  );
}
