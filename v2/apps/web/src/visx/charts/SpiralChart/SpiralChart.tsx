import React, { useMemo } from 'react';
import { scaleLinear } from '@visx/scale';
import { useChartSetup, useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, RadialFrame, AnnotationLayer } from '@core/components';
import { getValue, monthNames, years, angleForIndex, radiusForIndex, resolveData } from './SpiralChart.data';
import type { SpiralDatum } from './SpiralChart.data';
import { createSpiralStyles } from './SpiralChart.styles';
import { createSpiralChartMotion, pathVariants as __pathVariants_default, labelVariants as __labelVariants_default } from './SpiralChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';

/** Months at which to draw radial spokes: Jan, Apr, Jul, Oct */
const SPOKE_MONTHS = [0, 3, 6, 9];

interface SpiralTooltipData {
  datum: SpiralDatum;
  monthName: string;
}

export function SpiralChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createSpiralStyles,
    createMotion: createSpiralChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const pathVariants = (motionResult?.pathVariants ?? __pathVariants_default) as typeof __pathVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;
  const { spiralData: __data, totalPoints, valueDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { spiral, backgroundSpiral, monthLabel, yearLabel, spoke } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<SpiralTooltipData>();

  const padding = 60;
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;

  // Spiral sizing: base radius is the inner ring, radiusGrowth determines how far out it spirals
  const maxRadius = Math.min(innerWidth, innerHeight) / 2;
  const baseRadius = maxRadius * 0.25;
  const radiusGrowth = maxRadius * 0.7;

  // Pre-compute positions for each data point (center-relative: 0,0 is center)
  const points = useMemo(
    () => {
      if (innerWidth <= 0 || innerHeight <= 0) return [];
      return __data.map((d, i) => {
        const angle = angleForIndex(i);
        const r = radiusForIndex(i, baseRadius, radiusGrowth);
        return {
          x: r * Math.cos(angle),
          y: r * Math.sin(angle),
          datum: d,
          index: i,
        };
      });
    },
    [baseRadius, radiusGrowth, innerWidth, innerHeight, __data],
  );

  // Build the spiral path string by connecting all data points with smooth curves
  const spiralPath = useMemo(() => {
    if (points.length < 2) return '';
    let d = `M ${points[0].x},${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const midAngle = (angleForIndex(i - 1) + angleForIndex(i)) / 2;
      const midR = (radiusForIndex(i - 1, baseRadius, radiusGrowth) + radiusForIndex(i, baseRadius, radiusGrowth)) / 2;
      const cpx = midR * Math.cos(midAngle) * 1.02;
      const cpy = midR * Math.sin(midAngle) * 1.02;
      d += ` Q ${cpx},${cpy} ${points[i].x},${points[i].y}`;
    }
    return d;
  }, [points, baseRadius, radiusGrowth]);

  // Background spiral path (same shape, used for faint track)
  const bgSpiralPath = useMemo(() => {
    // Extend slightly beyond data to show the full spiral track
    const extendedCount = totalPoints + 2;
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i < extendedCount; i++) {
      const angle = angleForIndex(i);
      const r = radiusForIndex(Math.min(i, totalPoints - 1), baseRadius, radiusGrowth);
      pts.push({
        x: r * Math.cos(angle),
        y: r * Math.sin(angle),
      });
    }
    if (pts.length < 2) return '';
    let d = `M ${pts[0].x},${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const midAngle = (angleForIndex(i - 1) + angleForIndex(i)) / 2;
      const midR =
        (radiusForIndex(Math.min(i - 1, totalPoints - 1), baseRadius, radiusGrowth) +
          radiusForIndex(Math.min(i, totalPoints - 1), baseRadius, radiusGrowth)) /
        2;
      const cpx = midR * Math.cos(midAngle) * 1.02;
      const cpy = midR * Math.sin(midAngle) * 1.02;
      d += ` Q ${cpx},${cpy} ${pts[i].x},${pts[i].y}`;
    }
    return d;
  }, [baseRadius, radiusGrowth, totalPoints]);

  // Color scale: interpolate teal (low) -> blue (high) based on value
  const colorScale = scaleLinear<string>({
    domain: valueDomain,
    range: [spiral.colorLow, spiral.colorHigh],
  });

  // Stroke width scale: thicker line for higher values
  const strokeWidthScale = scaleLinear<number>({
    domain: valueDomain,
    range: [spiral.strokeWidthMin, spiral.strokeWidthMax],
  });

  // Build colored segments as individual path strings for the gradient effect
  const segments = useMemo(
    () => {
      if (points.length < 2) return [];
      return points.slice(1).map((curr, i) => {
        const prev = points[i];
        const midAngle = (angleForIndex(i) + angleForIndex(i + 1)) / 2;
        const midR =
          (radiusForIndex(i, baseRadius, radiusGrowth) + radiusForIndex(i + 1, baseRadius, radiusGrowth)) / 2;
        const cpx = midR * Math.cos(midAngle) * 1.02;
        const cpy = midR * Math.sin(midAngle) * 1.02;
        const d = `M ${prev.x},${prev.y} Q ${cpx},${cpy} ${curr.x},${curr.y}`;
        return {
          d,
          color: colorScale(getValue(curr.datum)) as string,
          strokeWidth: strokeWidthScale(getValue(curr.datum)) as number,
          datum: curr.datum,
          cx: curr.x,
          cy: curr.y,
          index: i + 1,
        };
      });
    },
    [points, baseRadius, radiusGrowth, colorScale, strokeWidthScale],
  );

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Radial spokes for Jan, Apr, Jul, Oct
  const maxSpokeRadius = baseRadius + radiusGrowth + 10;

  return (
    <div style={{ position: 'relative' }}>
      <RadialFrame width={width} height={height} padding={padding}>
        {(ctx) => (
          <>
            <defs>
              {/* Gradient definition for the main spiral stroke used in pathLength animation */}
              <linearGradient id={`${uid}-spiral-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={spiral.colorLow} />
                <stop offset="100%" stopColor={spiral.colorHigh} />
              </linearGradient>
            </defs>

            {/* Radial spokes */}
            {SPOKE_MONTHS.map((monthIdx) => {
              const angle = (monthIdx / 12) * 2 * Math.PI - Math.PI / 2;
              const x1 = (baseRadius - 10) * Math.cos(angle);
              const y1 = (baseRadius - 10) * Math.sin(angle);
              const x2 = maxSpokeRadius * Math.cos(angle);
              const y2 = maxSpokeRadius * Math.sin(angle);
              return (
                <line
                  key={`spoke-${monthIdx}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={spoke.stroke}
                  strokeOpacity={spoke.strokeOpacity}
                  strokeWidth={spoke.strokeWidth}
                />
              );
            })}

            {/* Month labels at 12 o'clock positions around outer ring */}
            {monthNames.map((name, monthIdx) => {
              const angle = (monthIdx / 12) * 2 * Math.PI - Math.PI / 2;
              const labelR = maxSpokeRadius + 14;
              const x = labelR * Math.cos(angle);
              const y = labelR * Math.sin(angle);

              let textAnchor: 'start' | 'middle' | 'end' = 'middle';
              if (Math.cos(angle) > 0.3) textAnchor = 'start';
              else if (Math.cos(angle) < -0.3) textAnchor = 'end';

              let dy = '0.35em';
              if (Math.sin(angle) < -0.5) dy = '0em';
              else if (Math.sin(angle) > 0.5) dy = '0.7em';

              return (
                <AnimatedElement
                  key={`month-label-${monthIdx}`}
                  animate={animate}
                  element="g"
                  variants={labelVariants}
                >
                  <text
                    x={x}
                    y={y}
                    textAnchor={textAnchor}
                    dy={dy}
                    fill={monthLabel.fill}
                    fontSize={monthLabel.fontSize}
                    fontFamily={monthLabel.fontFamily}
                    fontWeight={monthLabel.fontWeight}
                  >
                    {name}
                  </text>
                </AnimatedElement>
              );
            })}

            {/* Year labels near each revolution start (January position) */}
            {years.map((year, yearIdx) => {
              const dataIndex = yearIdx * 12; // January of each year
              const angle = angleForIndex(dataIndex);
              const r = radiusForIndex(dataIndex, baseRadius, radiusGrowth);
              const x = (r - 18) * Math.cos(angle);
              const y = (r - 18) * Math.sin(angle);

              return (
                <AnimatedElement
                  key={`year-label-${year}`}
                  animate={animate}
                  element="g"
                  variants={labelVariants}
                >
                  <text
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={yearLabel.fill}
                    fontSize={yearLabel.fontSize}
                    fontFamily={yearLabel.fontFamily}
                    fontWeight={yearLabel.fontWeight}
                  >
                    {year}
                  </text>
                </AnimatedElement>
              );
            })}

            {/* Background spiral track */}
            <path
              d={bgSpiralPath}
              fill="none"
              stroke={backgroundSpiral.stroke}
              strokeOpacity={backgroundSpiral.strokeOpacity}
              strokeWidth={backgroundSpiral.strokeWidth}
              strokeLinecap="round"
            />

            {/* Animated main spiral path (single path with gradient for pathLength animation) */}
            {animate ? (
              <AnimatedElement
                animate={animate}
                element="path"
                d={spiralPath}
                fill="none"
                stroke={`url(#${uid}-spiral-grad)`}
                strokeWidth={10}
                strokeLinecap="round"
                variants={pathVariants}
              />
            ) : null}

            {/* Colored segments drawn on top for per-segment color (visible after animation or when not animating) */}
            {!animate &&
              segments.map((seg, i) => (
                <path
                  key={`seg-${i}`}
                  d={seg.d}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={seg.strokeWidth}
                  strokeLinecap="round"
                  style={{ cursor: 'pointer' }}
                  onMouseMove={(e) => handleMouseMove(e, i, { datum: seg.datum, monthName: monthNames[seg.datum.month] })}
                  onMouseLeave={handleMouseLeave}
                />
              ))}

            {/* Invisible wider hit-area segments for tooltip when animating */}
            {animate &&
              segments.map((seg, i) => (
                <path
                  key={`hit-${i}`}
                  d={seg.d}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={Math.max(seg.strokeWidth, 16)}
                  strokeLinecap="round"
                  style={{ cursor: 'pointer' }}
                  onMouseMove={(e) => handleMouseMove(e, i, { datum: seg.datum, monthName: monthNames[seg.datum.month] })}
                  onMouseLeave={handleMouseLeave}
                />
              ))}

            {/* Small dots at each data point for reference */}
            {points.map((pt, i) => {
              const dotColor = colorScale(getValue(pt.datum)) as string;
              return (
                <AnimatedElement
                  key={`dot-${i}`}
                  animate={animate}
                  element="circle"
                  cx={pt.x}
                  cy={pt.y}
                  r={3}
                  fill={dotColor}
                  stroke={tokens.colors.surface}
                  strokeWidth={1}
                  transition={{ delay: 2.2 + i * 0.02, duration: 0.3 }}
                  style={{ cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, i, { datum: pt.datum, monthName: monthNames[pt.datum.month] })
                  }
                  onMouseLeave={handleMouseLeave}
                />
              );
            })}

            {/* Annotations */}
            {annotations && annotations.length > 0 && (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'polar',
                innerWidth: width,
                innerHeight: height,
                resolveX: (v) => {
                  const idx = typeof v === 'number' ? v : parseInt(String(v), 10);
                  if (isNaN(idx) || idx < 0 || idx >= points.length) return null;
                  return ctx.centerX + points[idx].x;
                },
                resolveY: (v) => {
                  const idx = typeof v === 'number' ? v : parseInt(String(v), 10);
                  if (isNaN(idx) || idx < 0 || idx >= points.length) return null;
                  return ctx.centerY + points[idx].y;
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
          </>
        )}
      </RadialFrame>

      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              {data.monthName} {data.datum.year}
            </div>
            <div>
              Web Traffic:{' '}
              <strong>{data.datum.value.toLocaleString()}</strong>
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
