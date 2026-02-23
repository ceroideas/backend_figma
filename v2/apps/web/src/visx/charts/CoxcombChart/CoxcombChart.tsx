import React from 'react';
import { Pie } from '@visx/shape';
import { scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { AnimatedElement, ChartTooltip, RadialFrame } from '@core/components';
import { getValue, getMonth, resolveData } from './CoxcombChart.data';
import type { CoxcombDatum } from './CoxcombChart.data';
import { createCoxcombStyles } from './CoxcombChart.styles';
import { createCoxcombChartMotion, wedgeVariants as __wedgeVariants_default, labelVariants as __labelVariants_default } from './CoxcombChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

/** Each datum gets an equal angular slice; the RADIUS varies by value. */
const equalValue = () => 1;

export function CoxcombChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createCoxcombStyles,
    createMotion: createCoxcombChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const wedgeVariants = (motionResult?.wedgeVariants ?? __wedgeVariants_default) as typeof __wedgeVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const { coxcombData: __data, maxValue } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ month: string; value: number }>();

  const { margin, wedgeColors, wedgeOpacity, wedgeStroke, wedgeStrokeWidth, label } = mergedStyles;

  const padding = Math.max(margin.top, margin.right, margin.bottom, margin.left);

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;
  const maxRadius = Math.min(innerWidth, innerHeight) / 2;
  if (maxRadius <= 0) return null;

  /** Scale value to radius. */
  const radiusScale = scaleLinear<number>({
    domain: [0, maxValue],
    range: [maxRadius * 0.15, maxRadius],
  });

  return (
    <div style={{ position: 'relative' }}>
      <RadialFrame width={width} height={height} padding={padding}>
          <Pie
            data={__data}
            pieValue={equalValue}
            outerRadius={maxRadius}
            innerRadius={0}
            padAngle={0}
          >
            {(pie) =>
              pie.arcs.map((arc, i) => {
                const datum = arc.data;
                const outerR = radiusScale(getValue(datum));
                const startAngle = arc.startAngle;
                const endAngle = arc.endAngle;

                // Convert polar to cartesian
                const x1 = outerR * Math.cos(startAngle - Math.PI / 2);
                const y1 = outerR * Math.sin(startAngle - Math.PI / 2);
                const x2 = outerR * Math.cos(endAngle - Math.PI / 2);
                const y2 = outerR * Math.sin(endAngle - Math.PI / 2);
                const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;

                const pathD = [
                  `M 0,0`,
                  `L ${x1},${y1}`,
                  `A ${outerR},${outerR} 0 ${largeArc} 1 ${x2},${y2}`,
                  `Z`,
                ].join(' ');

                const fill = wedgeColors[i % wedgeColors.length];
                const isHovered = hoveredIndex === i;

                // Label position at fixed radius outside the wedge
                const midAngle = (startAngle + endAngle) / 2 - Math.PI / 2;
                const labelR = maxRadius + 14;
                const lx = labelR * Math.cos(midAngle);
                const ly = labelR * Math.sin(midAngle);

                return (
                  <g key={`wedge-${uid}-${i}`}>
                    <AnimatedElement
                      animate={animate}
                      element="path"
                      d={pathD}
                      fill={fill}
                      opacity={isHovered ? 1 : wedgeOpacity}
                      stroke={wedgeStroke}
                      strokeWidth={wedgeStrokeWidth}
                      variants={wedgeVariants}
                      custom={i}
                      style={{ transformOrigin: '0px 0px', cursor: 'pointer' }}
                      onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                        handleMouseMove(e, i, { month: getMonth(datum), value: getValue(datum) })
                      }
                      onMouseLeave={handleMouseLeave}
                    />

                    <AnimatedElement
                      animate={animate}
                      element="text"
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={label.fill}
                      fontSize={label.fontSize}
                      fontFamily={label.fontFamily}
                      fontWeight={label.fontWeight}
                      variants={labelVariants}
                      custom={i}
                      pointerEvents="none"
                    >
                      {getMonth(datum)}
                    </AnimatedElement>
                  </g>
                );
              })
            }
          </Pie>

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'polar',
              innerWidth: maxRadius * 2,
              innerHeight: maxRadius * 2,
              resolveX: (v) => {
                // For polar chart, resolve angle index to x position
                if (typeof v === 'number' && v >= 0 && v < __data.length) {
                  const angle = (v / __data.length) * 2 * Math.PI - Math.PI / 2;
                  const r = radiusScale(getValue(__data[v]));
                  return r * Math.cos(angle);
                }
                if (typeof v === 'string') {
                  const idx = __data.findIndex(d => getMonth(d) === v);
                  if (idx >= 0) {
                    const angle = ((idx + 0.5) / __data.length) * 2 * Math.PI - Math.PI / 2;
                    const r = radiusScale(getValue(__data[idx]));
                    return r * Math.cos(angle);
                  }
                }
                return null;
              },
              resolveY: (v) => {
                if (typeof v === 'number' && v >= 0 && v < __data.length) {
                  const angle = (v / __data.length) * 2 * Math.PI - Math.PI / 2;
                  const r = radiusScale(getValue(__data[v]));
                  return r * Math.sin(angle);
                }
                if (typeof v === 'string') {
                  const idx = __data.findIndex(d => getMonth(d) === v);
                  if (idx >= 0) {
                    const angle = ((idx + 0.5) / __data.length) * 2 * Math.PI - Math.PI / 2;
                    const r = radiusScale(getValue(__data[idx]));
                    return r * Math.sin(angle);
                  }
                }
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
      </RadialFrame>
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.month}</div>
            <div>Value: {data.value}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
