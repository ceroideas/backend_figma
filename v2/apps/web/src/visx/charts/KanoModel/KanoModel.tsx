import React from 'react';
import { LinePath } from '@visx/shape';
import { curveBasis } from '@visx/curve';
import { scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { localPoint } from '@visx/event';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { resolveData, getX, getY } from './KanoModel.data';
import type { CurveKey, Point } from './KanoModel.data';
import { createKanoStyles } from './KanoModel.styles';
import { createKanoModelMotion, pathVariants as __pathVariants_default, pathTransition as __pathTransition_default, crosshairVariants as __crosshairVariants_default, labelVariants as __labelVariants_default } from './KanoModel.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useChartInView } from '@core/motion';
import { motion } from 'framer-motion';
import type { Transition, Variants } from 'framer-motion';

interface TooltipDatum {
  curve: CurveKey;
  label: string;
  color: string;
  point: Point;
}

const SERIES_KEYS: readonly CurveKey[] = ['mustBe', 'performance', 'delighter'] as const;

export function KanoModel({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createKanoStyles,
    createMotion: createKanoModelMotion,
    styleOverrides,
    motionOverrides,
  });
  const inView = useChartInView();
  const pathVariants = (motionResult?.pathVariants ?? __pathVariants_default) as Variants;
  const pathTransition = (motionResult?.pathTransition ?? __pathTransition_default) as (i: number) => Transition;
  const crosshairVariants = (motionResult?.crosshairVariants ?? __crosshairVariants_default) as Variants;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as Variants;

  const { kanoData: __data, curveKeys } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, curves, crosshair, axisLabel, curveLabel, quadrantLabel } = mergedStyles;

  const { toggleSeries, isVisible } = useSeriesToggle(SERIES_KEYS);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipDatum, CurveKey>();

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({ domain: [-5, 5], range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: [-5, 5], range: [innerHeight, 0] });

  const originX = xScale(0);
  const originY = yScale(0);

  const endpointLabels: Record<CurveKey, { point: Point; anchor: 'start' | 'middle' | 'end'; dx: number; dy: number }> = {
    mustBe: {
      point: __data.mustBe[__data.mustBe.length - 1],
      anchor: 'start',
      dx: 6,
      dy: 4,
    },
    performance: {
      point: __data.performance[__data.performance.length - 1],
      anchor: 'start',
      dx: 6,
      dy: -6,
    },
    delighter: {
      point: __data.delighter[__data.delighter.length - 1],
      anchor: 'start',
      dx: 6,
      dy: -6,
    },
  };

  const legendItems = curveKeys.map(key => ({
    key,
    label: curves[key].label,
    color: curves[key].color,
  }));

  const onOverlayMouseMove = (event: React.MouseEvent<SVGRectElement>) => {
    const coords = localPoint(event);
    if (!coords) return;

    const chartX = coords.x - margin.left;
    const xValue = xScale.invert(chartX);

    let nearest: TooltipDatum | null = null;
    let nearestKey: CurveKey | null = null;
    let minDist = Infinity;

    for (const key of curveKeys) {
      if (!isVisible(key)) continue;
      const curveData = __data[key];
      let closestPt = curveData[0];
      let closestDist = Math.abs(closestPt.x - xValue);
      for (const pt of curveData) {
        const dist = Math.abs(pt.x - xValue);
        if (dist < closestDist) {
          closestDist = dist;
          closestPt = pt;
        }
      }
      const screenDist = Math.abs(yScale(closestPt.y) - (coords.y - margin.top));
      if (screenDist < minDist) {
        minDist = screenDist;
        nearestKey = key;
        nearest = {
          curve: key,
          label: curves[key].label,
          color: curves[key].color,
          point: closestPt,
        };
      }
    }

    if (nearest && nearestKey && minDist < 40) {
      handleMouseMove(event, nearestKey, nearest);
    } else {
      handleMouseLeave();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
        <svg width={chartWidth} height={chartHeight} style={{ overflow: 'visible' }}>
          <Group left={margin.left} top={margin.top}>
            {/* Quadrant labels */}
            <text
              x={innerWidth * 0.75}
              y={innerHeight * 0.15}
              textAnchor="middle"
              fontSize={quadrantLabel.fontSize}
              fontFamily={quadrantLabel.fontFamily}
              fill={quadrantLabel.fill}
              opacity={quadrantLabel.opacity}
              fontWeight={quadrantLabel.fontWeight}
            >
              Satisfied
            </text>
            <text
              x={innerWidth * 0.25}
              y={innerHeight * 0.85}
              textAnchor="middle"
              fontSize={quadrantLabel.fontSize}
              fontFamily={quadrantLabel.fontFamily}
              fill={quadrantLabel.fill}
              opacity={quadrantLabel.opacity}
              fontWeight={quadrantLabel.fontWeight}
            >
              Dissatisfied
            </text>

            {/* Crosshair axes */}
            <AnimatedElement
              animate={animate}
              element="g"
              variants={crosshairVariants}
              style={{ transformOrigin: `${originX}px ${originY}px` }}
            >
              <line
                x1={0}
                y1={originY}
                x2={innerWidth}
                y2={originY}
                stroke={crosshair.stroke}
                strokeWidth={crosshair.strokeWidth}
                strokeDasharray={crosshair.strokeDasharray}
              />
              <line
                x1={originX}
                y1={0}
                x2={originX}
                y2={innerHeight}
                stroke={crosshair.stroke}
                strokeWidth={crosshair.strokeWidth}
                strokeDasharray={crosshair.strokeDasharray}
              />
            </AnimatedElement>

            {/* Axis labels */}
            <text
              x={innerWidth}
              y={originY - 8}
              textAnchor="end"
              fontSize={axisLabel.fontSize}
              fontFamily={axisLabel.fontFamily}
              fill={axisLabel.fill}
              fontWeight={axisLabel.fontWeight}
            >
              Implementation
            </text>
            <text
              x={originX + 8}
              y={14}
              textAnchor="start"
              fontSize={axisLabel.fontSize}
              fontFamily={axisLabel.fontFamily}
              fill={axisLabel.fill}
              fontWeight={axisLabel.fontWeight}
            >
              Satisfaction
            </text>

            {/* Curves */}
            {curveKeys.map((key, ci) => {
              if (!isVisible(key)) return null;
              const data = __data[key];
              const color = curves[key].color;

              return (
                <g key={`curve-${uid}-${key}`}>
                  {animate ? (
                    <motion.path
                      d={
                        data
                          .map((pt, j) => {
                            const px = xScale(pt.x);
                            const py = yScale(pt.y);
                            return j === 0 ? `M${px},${py}` : `L${px},${py}`;
                          })
                          .join(' ')
                      }
                      fill="none"
                      stroke={color}
                      strokeWidth={mergedStyles.strokeWidth}
                      strokeLinecap="round"
                      variants={pathVariants}
                      initial="hidden"
                      animate={inView ? 'visible' : 'hidden'}
                      transition={pathTransition(ci)}
                    />
                  ) : (
                    <LinePath
                      data={data}
                      x={(d) => xScale(getX(d)) ?? 0}
                      y={(d) => yScale(getY(d)) ?? 0}
                      curve={curveBasis}
                      stroke={color}
                      strokeWidth={mergedStyles.strokeWidth}
                      strokeLinecap="round"
                    />
                  )}
                </g>
              );
            })}

            {/* Endpoint labels */}
            {curveKeys.map((key, ci) => {
              if (!isVisible(key)) return null;
              const ep = endpointLabels[key];
              const color = curves[key].color;
              const label = curves[key].label;

              return (
                <AnimatedElement
                  key={`label-${uid}-${key}`}
                  animate={animate}
                  element="text"
                  x={xScale(ep.point.x) + ep.dx}
                  y={yScale(ep.point.y) + ep.dy}
                  textAnchor={ep.anchor}
                  fontSize={curveLabel.fontSize}
                  fontFamily={curveLabel.fontFamily}
                  fontWeight={curveLabel.fontWeight}
                  fill={color}
                  style={{ pointerEvents: 'none' }}
                  variants={labelVariants}
                  custom={ci}
                >
                  {label}
                </AnimatedElement>
              );
            })}

            {/* Tooltip overlay */}
            <rect
              x={0}
              y={0}
              width={innerWidth}
              height={innerHeight}
              fill="transparent"
              onMouseMove={onOverlayMouseMove}
              onMouseLeave={handleMouseLeave}
            />

            {/* Tooltip crosshair dot */}
            {tooltipProps.tooltipOpen && tooltipProps.tooltipData && (
              <circle
                cx={xScale(tooltipProps.tooltipData.point.x)}
                cy={yScale(tooltipProps.tooltipData.point.y)}
                r={4}
                fill={tooltipProps.tooltipData.color}
                stroke={tokens.colors.surface}
                strokeWidth={2}
                pointerEvents="none"
              />
            )}

            {/* Annotations */}
            {annotations && annotations.length > 0 && (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'cartesian',
                innerWidth,
                innerHeight,
                resolveX: (v) => {
                  if (typeof v === 'number') return xScale(v) ?? null;
                  return null;
                },
                resolveY: (v) => yScale(v) ?? null,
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
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: data.color,
                    marginRight: 6,
                  }}
                />
                <strong>{data.label}</strong>
              </div>
              <div style={{ marginTop: 2, color: tokens.colors.textSecondary }}>
                x: {data.point.x.toFixed(2)}, y: {data.point.y.toFixed(2)}
              </div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={legendItems}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="line"
        position="right"
      />
    </div>
  );
}
