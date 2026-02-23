import React from 'react';
import { arc as d3Arc } from 'd3-shape';
import { scaleLinear } from '@visx/scale';
import { resolveData, getScore, getMax, getZones } from './GaugeChart.data';
import { createGaugeStyles } from './GaugeChart.styles';
import { createGaugeChartMotion, needleVariants as __needleVariants_default, arcVariants as __arcVariants_default, centerTextVariants as __centerTextVariants_default } from './GaugeChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useChartSetup, useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, RadialFrame } from '@core/components';

type GaugeTooltipData =
  | { kind: 'zone'; label: string; min: number; max: number; color: string }
  | { kind: 'needle'; value: number };

// d3 arc convention: 0 = 12 o'clock, positive = clockwise
// Gauge spans 270 degrees: from 7 o'clock (-3π/4) to 5 o'clock (3π/4)
const START_ANGLE = (-3 * Math.PI) / 4;
const END_ANGLE = (3 * Math.PI) / 4;
const TICK_VALUES = [0, 25, 50, 75, 100];

export function GaugeChart({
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
  const { mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createGaugeStyles,
    createMotion: createGaugeChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const needleVariants = (motionResult as any)?.needleVariants ?? __needleVariants_default;
  const arcVariants = (motionResult as any)?.arcVariants ?? __arcVariants_default;
  const centerTextVariants = (motionResult as any)?.centerTextVariants ?? __centerTextVariants_default;

  const { gaugeData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<GaugeTooltipData, string>();

  const { zoneColors, needle, centerLabel, subLabel, tick, arc } = mergedStyles;

  const radius = Math.min(width, height) / 2 - 40;
  const innerRadius = radius * 0.72;

  if (radius <= 0) return null;

  // Gauge is slightly offset downward to accommodate the 270° arc sweep
  const centerYRatio = 0.5 + (radius * 0.15) / height;

  const score = getScore(__data);
  const max = getMax(__data);
  const zones = getZones(__data);

  // Map value (0–max) to d3 arc angle (radians)
  const angleScale = scaleLinear({
    domain: [0, max],
    range: [START_ANGLE, END_ANGLE],
  });

  const needleAngleRad = angleScale(score);

  // d3 arc convention position helper: 0 = top, clockwise
  // x = sin(θ) * r, y = -cos(θ) * r
  const angleToXY = (angle: number, r: number) => ({
    x: Math.sin(angle) * r,
    y: -Math.cos(angle) * r,
  });

  const needleTip = angleToXY(needleAngleRad, radius - 10);

  // Build zone arcs
  const arcGen = d3Arc().cornerRadius(0);

  const zoneArcs = zones.map((zone, i) => {
    const sa = angleScale(zone.min);
    const ea = angleScale(zone.max);
    let color: string;
    if (i === 0) color = zoneColors.poor;
    else if (i === 1) color = zoneColors.fair;
    else color = zoneColors.good;

    const pathD = arcGen({
      startAngle: sa,
      endAngle: ea,
      innerRadius,
      outerRadius: radius,
    } as any) ?? '';

    return { pathD, color, label: zone.label, min: zone.min, max: zone.max };
  });

  return (
    <div style={{ position: 'relative' }}>
      <RadialFrame width={width} height={height} padding={40} centerYRatio={centerYRatio}>
        {(ctx) => (<>
          {/* Zone arcs */}
          {zoneArcs.map((z, i) => (
            <AnimatedElement
              key={`zone-arc-${uid}-${i}`}
              animate={animate}
              element="path"
              d={z.pathD}
              fill={z.color}
              stroke="none"
              strokeWidth={arc.strokeWidth}
              variants={arcVariants}
              custom={i}
              style={{ cursor: 'pointer' }}
              onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                handleMouseMove(e, `zone-${i}`, {
                  kind: 'zone',
                  label: z.label,
                  min: z.min,
                  max: z.max,
                  color: z.color,
                })
              }
              onMouseLeave={handleMouseLeave}
            />
          ))}

          {/* Tick marks & labels */}
          {TICK_VALUES.map((value, i) => {
            const angle = angleScale(value);
            const inner = angleToXY(angle, radius);
            const outer = angleToXY(angle, radius + 8);
            const labelPos = angleToXY(angle, radius + 22);

            return (
              <g key={`tick-${uid}-${i}`}>
                <line
                  x1={inner.x}
                  y1={inner.y}
                  x2={outer.x}
                  y2={outer.y}
                  stroke={tick.stroke}
                  strokeWidth={tick.strokeWidth}
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={tick.labelFill}
                  fontSize={tick.labelFontSize}
                  fontFamily={tick.labelFontFamily}
                >
                  {value}
                </text>
              </g>
            );
          })}

          {/* Needle */}
          <AnimatedElement
            animate={animate}
            element="g"
            variants={needleVariants}
            style={{ transformOrigin: '0px 0px', cursor: 'pointer' }}
            onMouseMove={(e: React.MouseEvent<SVGGElement>) =>
              handleMouseMove(e, 'needle', { kind: 'needle', value: score })
            }
            onMouseLeave={handleMouseLeave}
          >
            <line
              x1={0}
              y1={0}
              x2={needleTip.x}
              y2={needleTip.y}
              stroke={needle.stroke}
              strokeWidth={Math.max(needle.strokeWidth, 8)}
              strokeLinecap="round"
              style={{ opacity: 0 }}
            />
            <line
              x1={0}
              y1={0}
              x2={needleTip.x}
              y2={needleTip.y}
              stroke={needle.stroke}
              strokeWidth={needle.strokeWidth}
              strokeLinecap="round"
            />
            <circle cx={0} cy={0} r={6} fill={needle.fill} />
          </AnimatedElement>

          {/* Center text */}
          <AnimatedElement
            animate={animate}
            element="g"
            variants={centerTextVariants}
          >
            <text
              textAnchor="middle"
              dominantBaseline="central"
              dy="0.3em"
              fill={centerLabel.fill}
              fontSize={centerLabel.fontSize}
              fontFamily={centerLabel.fontFamily}
              fontWeight={centerLabel.fontWeight}
            >
              {score}
            </text>
            <text
              textAnchor="middle"
              dominantBaseline="central"
              dy="2.2em"
              fill={subLabel.fill}
              fontSize={subLabel.fontSize}
              fontFamily={subLabel.fontFamily}
              fontWeight={subLabel.fontWeight}
            >
              Performance Score
            </text>
          </AnimatedElement>

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'pixel',
              innerWidth: width,
              innerHeight: height,
              resolveX: (v) => typeof v === 'number' ? v * width : null,
              resolveY: (v) => v * height,
              centerX: ctx.centerX,
              centerY: ctx.centerY,
              radius,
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
        </>)}
      </RadialFrame>

      {/* Tooltip */}
      <ChartTooltip
        tooltipOpen={tooltipProps.tooltipOpen}
        tooltipData={tooltipProps.tooltipData}
        tooltipLeft={tooltipProps.tooltipLeft}
        tooltipTop={tooltipProps.tooltipTop}
        tooltipStyle={tooltipStyle}
      >
        {(data) =>
          data.kind === 'zone' ? (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: 10,
                    height: 10,
                    borderRadius: 2,
                    backgroundColor: data.color,
                  }}
                />
                {data.label}
              </div>
              <div>
                Range: <strong>{data.min}&ndash;{data.max}</strong>
              </div>
            </>
          ) : (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Current Value</div>
              <div>
                Score: <strong>{data.value}</strong>
              </div>
            </>
          )
        }
      </ChartTooltip>
    </div>
  );
}
