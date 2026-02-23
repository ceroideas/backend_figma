import React from 'react';
import LineRadial from '@visx/shape/lib/shapes/LineRadial';
import { scaleLinear } from '@visx/scale';
import { curveCardinalClosed } from '@visx/curve';
import { useChartSetup, useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, RadialFrame } from '@core/components';
import { getMonth, getValue, getAngle, resolveData } from './RadialLineChart.data';
import type { RadialLineDatum } from './RadialLineChart.data';
import { createRadialLineStyles } from './RadialLineChart.styles';
import { createRadialLineChartMotion, pathVariants as __pathVariants_default, areaVariants as __areaVariants_default } from './RadialLineChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

const NUM_CONCENTRIC = 5;

interface RadialLineTooltipData {
  month: string;
  value: number;
}

export function RadialLineChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createRadialLineStyles,
    createMotion: createRadialLineChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const pathVariants = (motionResult?.pathVariants ?? __pathVariants_default) as typeof __pathVariants_default;
  const areaVariants = (motionResult?.areaVariants ?? __areaVariants_default) as typeof __areaVariants_default;

  const { radialLineData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<RadialLineTooltipData, string>();

  const {
    line: lineStyle,
    area: areaStyle,
    concentricGuide,
    spoke,
    monthLabel,
    tickLabel,
    dot: dotStyle,
  } = mergedStyles;

  const maxRadius = Math.min(width, height) / 2 - 50;
  const innerWidth = maxRadius * 2;
  const innerHeight = maxRadius * 2;

  if (maxRadius <= 0) return null;

  const maxValue = Math.max(...__data.map(getValue));
  const niceMax = Math.ceil(maxValue / 5) * 5;

  const radiusScale = scaleLinear<number>({
    domain: [0, niceMax],
    range: [0, maxRadius],
  });

  const guideValues = Array.from({ length: NUM_CONCENTRIC }, (_, i) =>
    ((i + 1) / NUM_CONCENTRIC) * niceMax
  );

  const pointAt = (angle: number, r: number) => ({
    x: r * Math.sin(angle),
    y: -r * Math.cos(angle),
  });

  return (
    <div style={{ position: 'relative' }}>
      <RadialFrame width={width} height={height} padding={50}>
          {/* Concentric circle guidelines */}
          {guideValues.map((val, i) => {
            const r = radiusScale(val);
            return (
              <circle
                key={`guide-${uid}-${i}`}
                r={r}
                fill={concentricGuide.fill}
                stroke={concentricGuide.stroke}
                strokeOpacity={concentricGuide.strokeOpacity}
              />
            );
          })}

          {/* Radial spokes (one per month) */}
          {__data.map((d, i) => {
            const angle = getAngle(d);
            const outerPoint = pointAt(angle, maxRadius);
            return (
              <line
                key={`spoke-${uid}-${i}`}
                x1={0}
                y1={0}
                x2={outerPoint.x}
                y2={outerPoint.y}
                stroke={spoke.stroke}
                strokeOpacity={spoke.strokeOpacity}
              />
            );
          })}

          {/* Value ticks on the first spoke (north / 0 angle) */}
          {guideValues.map((val, i) => {
            const r = radiusScale(val);
            return (
              <text
                key={`tick-${uid}-${i}`}
                x={4}
                y={-r}
                fill={tickLabel.fill}
                fontSize={tickLabel.fontSize}
                fontFamily={tickLabel.fontFamily}
                dominantBaseline="middle"
                textAnchor="start"
              >
                {val}°
              </text>
            );
          })}

          {/* Month labels at outer edge of each spoke */}
          {__data.map((d, i) => {
            const angle = getAngle(d);
            const labelRadius = maxRadius + 18;
            const pos = pointAt(angle, labelRadius);

            let textAnchor: 'start' | 'middle' | 'end' = 'middle';
            if (pos.x > 5) textAnchor = 'start';
            else if (pos.x < -5) textAnchor = 'end';

            return (
              <text
                key={`label-${uid}-${i}`}
                x={pos.x}
                y={pos.y}
                fill={monthLabel.fill}
                fontSize={monthLabel.fontSize}
                fontFamily={monthLabel.fontFamily}
                fontWeight={monthLabel.fontWeight}
                textAnchor={textAnchor}
                dominantBaseline="central"
              >
                {getMonth(d)}
              </text>
            );
          })}

          {/* Area fill under the radial line */}
          <LineRadial<RadialLineDatum>
            data={__data}
            angle={(d) => getAngle(d)}
            radius={(d) => radiusScale(getValue(d))}
            curve={curveCardinalClosed}
          >
            {({ path }) => {
              const d = path(__data) || '';
              return (
                <AnimatedElement
                  animate={animate}
                  element="path"
                  d={d}
                  fill={areaStyle.fill}
                  fillOpacity={areaStyle.fillOpacity}
                  stroke="none"
                  variants={areaVariants}
                />
              );
            }}
          </LineRadial>

          {/* Radial line stroke */}
          <LineRadial<RadialLineDatum>
            data={__data}
            angle={(d) => getAngle(d)}
            radius={(d) => radiusScale(getValue(d))}
            curve={curveCardinalClosed}
          >
            {({ path }) => {
              const d = path(__data) || '';
              return (
                <AnimatedElement
                  animate={animate}
                  element="path"
                  d={d}
                  fill="none"
                  stroke={lineStyle.stroke}
                  strokeWidth={lineStyle.strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  variants={pathVariants}
                />
              );
            }}
          </LineRadial>

          {/* Interactive data point dots */}
          {__data.map((d, i) => {
            const r = radiusScale(getValue(d));
            const pos = pointAt(getAngle(d), r);
            const month = getMonth(d);
            const isHovered = hoveredKey === month;

            return (
              <circle
                key={`dot-${uid}-${i}`}
                cx={pos.x}
                cy={pos.y}
                r={isHovered ? dotStyle.hoverRadius : dotStyle.radius}
                fill={dotStyle.fill}
                stroke={isHovered ? tokens.colors.surface : dotStyle.stroke}
                strokeWidth={isHovered ? 2.5 : dotStyle.strokeWidth}
                style={{
                  cursor: 'pointer',
                  transition: 'r 0.15s ease, stroke-width 0.15s ease',
                }}
                onMouseMove={(e) =>
                  handleMouseMove(e, month, { month, value: getValue(d) })
                }
                onMouseLeave={handleMouseLeave}
              />
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'polar',
              innerWidth,
              innerHeight,
              centerX: 0,
              centerY: 0,
              radius: maxRadius,
              resolveX: (v) => {
                if (typeof v === 'number') return v;
                const idx = __data.findIndex((d) => getMonth(d) === v);
                if (idx < 0) return null;
                const angle = getAngle(__data[idx]);
                const r = radiusScale(getValue(__data[idx]));
                return r * Math.sin(angle);
              },
              resolveY: (v) => {
                const r = radiusScale(v);
                return -r;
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
      </RadialFrame>

      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              {data.month}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  display: 'inline-block',
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: lineStyle.stroke,
                }}
              />
              <span>
                Temperature: <strong>{data.value}°C</strong>
              </span>
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
