import React from 'react';
import { AreaClosed, LinePath, Bar } from '@visx/shape';
import { curveNatural } from '@visx/curve';
import { scaleLinear } from '@visx/scale';
import { LinearGradient } from '@visx/gradient';
import { localPoint } from '@visx/event';
import { motion } from 'framer-motion';
import { bisector } from 'd3-array';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { stages, getX, getY, resolveData } from './ProductLifecycle.data';
import type { LifecycleDatum } from './ProductLifecycle.data';
import { createLifecycleStyles } from './ProductLifecycle.styles';
import { createProductLifecycleMotion, clipTransition as __clipTransition_default, bandVariants as __bandVariants_default } from './ProductLifecycle.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useChartInView } from '@core/motion';

const bisectX = bisector<LifecycleDatum, number>((d) => d.x).left;

export function ProductLifecycle({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createLifecycleStyles,
    createMotion: createProductLifecycleMotion,
    styleOverrides,
    motionOverrides,
  });
  const inView = useChartInView();
  const clipTransition = (motionResult?.clipTransition ?? __clipTransition_default) as typeof __clipTransition_default;
  const bandVariants = (motionResult?.bandVariants ?? __bandVariants_default) as typeof __bandVariants_default;

  const { lifecycleData: __data, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid } = mergedStyles;
  const { tooltipProps, showTooltip, hideTooltip } = useChartTooltip<LifecycleDatum>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const clipId = `lifecycle-clip-${uid}`;
  const gradientId = `lifecycle-grad-${uid}`;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xDomain: [number, number] = [0, 100];
  const xScale = scaleLinear({ domain: xDomain, range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: yDomain, range: [innerHeight, 0], nice: true });

  const tickCount = Math.max(2, Math.floor(innerWidth / 80));

  const getStage = (x: number) =>
    stages.find((s) => x >= s.startX && x < s.endX) ?? stages[stages.length - 1];

  const handleTooltip = (
    event: React.TouchEvent<SVGRectElement> | React.MouseEvent<SVGRectElement>,
  ) => {
    const coords = localPoint(event);
    if (!coords) return;
    const chartX = coords.x - margin.left;
    const x0 = xScale.invert(chartX);
    const index = bisectX(__data, x0, 1);
    const d0 = __data[index - 1];
    const d1 = __data[index];
    let datum = d0;
    if (d1 && getX(d1) !== undefined) {
      datum = x0 - getX(d0) > getX(d1) - x0 ? d1 : d0;
    }
    if (!datum) return;
    showTooltip({
      tooltipData: datum,
      tooltipLeft: xScale(getX(datum)) + margin.left,
      tooltipTop: yScale(getY(datum)) + margin.top,
    });
  };

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width}
        height={height}
        margin={margin}
        xScale={xScale}
        yScale={yScale}
        axis={axis}
        grid={grid}
        useSmartAxis
        numTicksX={tickCount}
        onLabelTooltip={onLabelTooltip}
      >
        <defs>
          <LinearGradient
            id={gradientId}
            from={mergedStyles.gradientFrom}
            fromOpacity={mergedStyles.gradientFromOpacity}
            to={mergedStyles.gradientTo}
            toOpacity={mergedStyles.gradientToOpacity}
          />
          <clipPath id={clipId}>
            {animate ? (
              <motion.rect
                x={0}
                y={0}
                height={innerHeight}
                initial={{ width: 0 }}
                animate={inView ? { width: innerWidth } : { width: 0 }}
                transition={clipTransition}
              />
            ) : (
              <rect x={0} y={0} width={innerWidth} height={innerHeight} />
            )}
          </clipPath>
        </defs>

          {/* Stage background bands */}
          {stages.map((stage, i) => {
            const x1 = xScale(stage.startX);
            const x2 = xScale(stage.endX);
            const bandWidth = x2 - x1;

            return (
              <AnimatedElement
                key={`band-${uid}-${i}`}
                animate={animate}
                element="rect"
                x={x1}
                y={0}
                width={bandWidth}
                height={innerHeight}
                fill={mergedStyles.stageColors[i]}
                variants={bandVariants}
                custom={i}
              />
            );
          })}

          {/* Boundary dashed lines between stages */}
          {stages.slice(1).map((stage, i) => {
            const px = xScale(stage.startX);
            return (
              <line
                key={`boundary-${uid}-${i}`}
                x1={px}
                y1={0}
                x2={px}
                y2={innerHeight}
                stroke={mergedStyles.boundaryStroke}
                strokeWidth={mergedStyles.boundaryStrokeWidth}
                strokeDasharray={mergedStyles.boundaryDash}
              />
            );
          })}

          {/* Area + Line, clipped for reveal animation */}
          <g clipPath={`url(#${clipId})`}>
            <AreaClosed
              data={__data}
              x={(d) => xScale(getX(d)) ?? 0}
              y={(d) => yScale(getY(d)) ?? 0}
              yScale={yScale}
              curve={curveNatural}
              fill={`url(#${gradientId})`}
            />
            <LinePath
              data={__data}
              x={(d) => xScale(getX(d)) ?? 0}
              y={(d) => yScale(getY(d)) ?? 0}
              curve={curveNatural}
              stroke={mergedStyles.lineColor}
              strokeWidth={mergedStyles.lineWidth}
            />
          </g>

          {/* Stage labels at top */}
          {stages.map((stage, i) => {
            const midX = xScale((stage.startX + stage.endX) / 2);
            return (
              <text
                key={`sLabel-${uid}-${i}`}
                x={midX}
                y={-8}
                textAnchor="middle"
                fontSize={mergedStyles.stageLabel.fontSize}
                fontFamily={mergedStyles.stageLabel.fontFamily}
                fill={mergedStyles.stageLabel.fill}
                fontWeight={mergedStyles.stageLabel.fontWeight}
                style={{ pointerEvents: 'none' }}
              >
                {stage.name}
              </text>
            );
          })}

          {/* Tooltip overlay */}
          <Bar
            x={0}
            y={0}
            width={innerWidth}
            height={innerHeight}
            fill="transparent"
            onMouseMove={handleTooltip}
            onTouchMove={handleTooltip}
            onMouseLeave={hideTooltip}
            onTouchEnd={hideTooltip}
          />

          {/* Tooltip indicator dot */}
          {tooltipProps.tooltipOpen && tooltipProps.tooltipData && (
            <circle
              cx={xScale(getX(tooltipProps.tooltipData))}
              cy={yScale(getY(tooltipProps.tooltipData))}
              r={4}
              fill={mergedStyles.lineColor}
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
              resolveY: (v) => yScale(v as number) ?? null,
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
      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              {getStage(getX(data)).name}
            </div>
            <div>
              Time: <strong>{getX(data).toFixed(0)}</strong>
            </div>
            <div>
              Sales: <strong>{getY(data).toFixed(1)}</strong>
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
