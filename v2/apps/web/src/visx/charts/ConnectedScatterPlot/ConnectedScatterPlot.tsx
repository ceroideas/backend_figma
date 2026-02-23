import React from 'react';
import { LinePath } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getYear, getX, getY, resolveData } from './ConnectedScatterPlot.data';
import { createConnectedScatterStyles } from './ConnectedScatterPlot.styles';
import { createConnectedScatterPlotMotion, pathVariants as __pathVariants_default, pathTransition as __pathTransition_default, dotVariants as __dotVariants_default, arrowVariants as __arrowVariants_default, labelVariants as __labelVariants_default } from './ConnectedScatterPlot.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface TooltipDatum {
  year: number;
  gdpGrowth: number;
  unemployment: number;
}

export function ConnectedScatterPlot({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createConnectedScatterStyles,
    createMotion: createConnectedScatterPlotMotion,
    styleOverrides,
    motionOverrides,
  });
  const pathVariants = (motionResult?.pathVariants ?? __pathVariants_default) as typeof __pathVariants_default;
  const pathTransition = (motionResult?.pathTransition ?? __pathTransition_default) as typeof __pathTransition_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const arrowVariants = (motionResult?.arrowVariants ?? __arrowVariants_default) as typeof __arrowVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;
  const { connectedData: __data, xDomain, yDomain, labelledIndices } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid } = mergedStyles;
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipDatum>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({
    domain: xDomain,
    range: [0, innerWidth],
    nice: true,
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  // Compute arrow positions: midpoint and angle for each segment
  const arrows: { x: number; y: number; angle: number }[] = [];
  for (let i = 0; i < __data.length - 1; i++) {
    const x1 = xScale(getX(__data[i])) ?? 0;
    const y1 = yScale(getY(__data[i])) ?? 0;
    const x2 = xScale(getX(__data[i + 1])) ?? 0;
    const y2 = yScale(getY(__data[i + 1])) ?? 0;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    arrows.push({ x: mx, y: my, angle });
  }

  const s = mergedStyles.arrow.size;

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
        numTicksX={5}
        tickFormatX={((v: unknown) => `${v}%`) as (v: unknown) => string}
        tickFormatY={((v: unknown) => `${v}%`) as (v: unknown) => string}
        showGridColumns
        onLabelTooltip={onLabelTooltip}
        xAxisTitle="GDP Growth %"
        yAxisTitle="Unemployment %"
      >
        {/* Arrow marker definition */}
        <defs>
          <marker
            id={`arrow-${uid}`}
            viewBox={`0 0 ${s} ${s}`}
            refX={s / 2}
            refY={s / 2}
            markerWidth={s}
            markerHeight={s}
            orient="auto"
          >
            <path
              d={`M0,0 L${s},${s / 2} L0,${s} Z`}
              fill={mergedStyles.arrow.fill}
              opacity={mergedStyles.arrow.opacity}
            />
          </marker>
        </defs>

          {/* Connected path */}
          <LinePath
            data={__data}
            x={(d) => xScale(getX(d)) ?? 0}
            y={(d) => yScale(getY(d)) ?? 0}
            curve={curveMonotoneX}
          >
            {({ path }) => {
              const d = path(__data) || '';
              return (
                <AnimatedElement
                  animate={animate}
                  element="path"
                  d={d}
                  fill={mergedStyles.path.fill}
                  stroke={mergedStyles.path.stroke}
                  strokeWidth={mergedStyles.path.strokeWidth}
                  variants={pathVariants}
                  transition={pathTransition}
                />
              );
            }}
          </LinePath>

          {/* Directional arrows along segments */}
          {arrows.map((a, i) => (
            <AnimatedElement
              key={`arrow-${uid}-${i}`}
              animate={animate}
              element="polygon"
              points={`0,${-s / 2} ${s},0 0,${s / 2}`}
              fill={mergedStyles.arrow.fill}
              opacity={mergedStyles.arrow.opacity}
              transform={`translate(${a.x}, ${a.y}) rotate(${a.angle})`}
              variants={arrowVariants}
              custom={i}
            />
          ))}

          {/* Dots at each data point */}
          {__data.map((d, i) => {
            const cx = xScale(getX(d)) ?? 0;
            const cy = yScale(getY(d)) ?? 0;

            return (
              <AnimatedElement
                key={`dot-${uid}-${i}`}
                animate={animate}
                element="circle"
                cx={cx}
                cy={cy}
                r={mergedStyles.dot.radius}
                fill={mergedStyles.dot.fill}
                stroke={mergedStyles.dot.stroke}
                strokeWidth={mergedStyles.dot.strokeWidth}
                variants={dotVariants}
                custom={i}
                style={{ cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                  handleMouseMove(e, i, {
                    year: getYear(d),
                    gdpGrowth: getX(d),
                    unemployment: getY(d),
                  })
                }
                onMouseLeave={handleMouseLeave}
              />
            );
          })}

          {/* Year labels on notable points */}
          {labelledIndices.map((idx) => {
            const d = __data[idx];
            const cx = xScale(getX(d)) ?? 0;
            const cy = yScale(getY(d)) ?? 0;

            return (
              <AnimatedElement
                key={`label-${uid}-${idx}`}
                animate={animate}
                element="text"
                x={cx + mergedStyles.yearLabel.offsetX}
                y={cy + mergedStyles.yearLabel.offsetY}
                fontSize={mergedStyles.yearLabel.fontSize}
                fontFamily={mergedStyles.yearLabel.fontFamily}
                fill={mergedStyles.yearLabel.fill}
                textAnchor="start"
                variants={labelVariants}
                custom={idx}
              >
                {getYear(d)}
              </AnimatedElement>
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => xScale(v as number) ?? null,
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

      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              {data.year}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
              <span>GDP Growth:</span>
              <strong>{data.gdpGrowth}%</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
              <span>Unemployment:</span>
              <strong>{data.unemployment}%</strong>
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
