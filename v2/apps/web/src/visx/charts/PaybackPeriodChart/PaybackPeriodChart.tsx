import React from 'react';
import { scaleLinear } from '@visx/scale';
import { AreaClosed, LinePath } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, CartesianFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { resolveData } from './PaybackPeriodChart.data';
import type { PaybackDatum } from './PaybackPeriodChart.data';
import { createPaybackPeriodStyles } from './PaybackPeriodChart.styles';
import { createPaybackPeriodChartMotion, clipVariants as __clipVariants_default, clipTransition as __clipTransition_default, paybackLineVariants as __paybackLineVariants_default, dotVariants as __dotVariants_default, annotationVariants as __annotationVariants_default } from './PaybackPeriodChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function PaybackPeriodChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createPaybackPeriodStyles,
    createMotion: createPaybackPeriodChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const clipVariants = (motionResult?.clipVariants ?? __clipVariants_default) as typeof __clipVariants_default;
  const clipTransition = (motionResult?.clipTransition ?? __clipTransition_default) as typeof __clipTransition_default;
  const paybackLineVariants = (motionResult?.paybackLineVariants ?? __paybackLineVariants_default) as typeof __paybackLineVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const annotationVariants = (motionResult?.annotationVariants ?? __annotationVariants_default) as typeof __annotationVariants_default;

  const { paybackData: __data, paybackMonth, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, negativeArea, positiveArea, line, breakevenLine, paybackMarker, annotation } = mergedStyles;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ month: number; cashFlow: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({
    domain: xDomain,
    range: [0, innerWidth],
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const zeroY = yScale(0);
  const paybackX = xScale(paybackMonth);

  // Split data for negative and positive areas
  const negativeData = __data.filter((d) => d.cumulativeCashFlow <= 0);
  const positiveData = __data.filter((d) => d.cumulativeCashFlow >= 0);

  // If we have a crossing point, add it to both arrays for seamless join
  const crossingPoint = { month: paybackMonth, cumulativeCashFlow: 0 };
  if (negativeData.length > 0 && positiveData.length > 0) {
    negativeData.push(crossingPoint);
    positiveData.unshift(crossingPoint);
  }

  const clipId = `payback-clip-${uid}`;

  const annotationText = `Payback: ${Math.round(paybackMonth)} months`;

  const formatCurrency = (val: number) => {
    if (val === 0) return '$0';
    if (Math.abs(val) >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
    return `$${(val / 1000).toFixed(0)}K`;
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
        numTicksX={8}
        numTicksY={6}
        tickFormatX={((v: unknown) => `M${Number(v)}`) as (v: unknown) => string}
        tickFormatY={((v: unknown) => {
          const val = Number(v);
          if (val === 0) return '$0';
          if (Math.abs(val) >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
          return `$${(val / 1000).toFixed(0)}K`;
        }) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
        <defs>
          <clipPath id={clipId}>
            <AnimatedElement
              animate={animate}
              element="rect"
              x={0}
              y={0}
              height={innerHeight + margin.top}
              width={animate ? undefined : innerWidth + margin.right}
              variants={clipVariants}
              transition={clipTransition}
            />
          </clipPath>
        </defs>

          {/* Breakeven line at $0 */}
          <line
            x1={0}
            y1={zeroY}
            x2={innerWidth}
            y2={zeroY}
            stroke={breakevenLine.stroke}
            strokeWidth={breakevenLine.strokeWidth}
            strokeDasharray={breakevenLine.strokeDasharray}
          />

          <g clipPath={`url(#${clipId})`}>
            {/* Negative area (below zero) */}
            {negativeData.length > 1 && (
              <AreaClosed
                data={negativeData}
                x={(d) => xScale(d.month)}
                y={(d) => yScale(d.cumulativeCashFlow)}
                yScale={yScale}
                curve={curveMonotoneX}
                fill={negativeArea.fill}
                opacity={negativeArea.opacity}
              />
            )}

            {/* Positive area (above zero) */}
            {positiveData.length > 1 && (
              <AreaClosed
                data={positiveData}
                x={(d) => xScale(d.month)}
                y={(d) => yScale(d.cumulativeCashFlow)}
                yScale={yScale}
                curve={curveMonotoneX}
                fill={positiveArea.fill}
                opacity={positiveArea.opacity}
              />
            )}

            {/* Main line */}
            <LinePath
              data={__data}
              x={(d) => xScale(d.month)}
              y={(d) => yScale(d.cumulativeCashFlow)}
              curve={curveMonotoneX}
              stroke={line.stroke}
              strokeWidth={line.strokeWidth}
            />
          </g>

          {/* Invisible overlay rects for tooltip interaction */}
          {__data.map((d, i) => {
            const cx = xScale(d.month);
            const prevMonth = i > 0 ? __data[i - 1].month : d.month;
            const nextMonth = i < __data.length - 1 ? __data[i + 1].month : d.month;
            const halfLeft = (d.month - prevMonth) / 2;
            const halfRight = (nextMonth - d.month) / 2;
            const rx = xScale(d.month - halfLeft);
            const rw = xScale(d.month + halfRight) - rx;
            return (
              <rect
                key={`hit-${uid}-${i}`}
                x={rx}
                y={0}
                width={Math.max(rw, 1)}
                height={innerHeight}
                fill="transparent"
                onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                  handleMouseMove(e, i, { month: d.month, cashFlow: d.cumulativeCashFlow })
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: 'pointer' }}
              />
            );
          })}

          {/* Payback vertical dashed line */}
          <AnimatedElement
            animate={animate}
            element="line"
            x1={paybackX}
            y1={0}
            x2={paybackX}
            y2={innerHeight}
            stroke={paybackMarker.stroke}
            strokeWidth={paybackMarker.strokeWidth}
            strokeDasharray={paybackMarker.strokeDasharray}
            variants={paybackLineVariants}
          />

          {/* Payback dot */}
          <AnimatedElement
            animate={animate}
            element="circle"
            cx={paybackX}
            cy={zeroY}
            r={paybackMarker.dotRadius}
            fill={paybackMarker.dotFill}
            stroke={paybackMarker.dotStroke}
            strokeWidth={paybackMarker.dotStrokeWidth}
            variants={dotVariants}
            style={{ transformOrigin: `${paybackX}px ${zeroY}px` }}
          />

          {/* Payback annotation label with background */}
          <AnimatedElement
            animate={animate}
            element="g"
            variants={annotationVariants}
          >
            <rect
              x={paybackX - annotation.bgPadX - annotationText.length * 3.2}
              y={zeroY - 28 - annotation.bgPadY}
              width={annotationText.length * 6.4 + annotation.bgPadX * 2}
              height={annotation.fontSize + annotation.bgPadY * 2}
              rx={annotation.bgRx}
              fill={annotation.bgFill}
              stroke={annotation.bgStroke}
              strokeWidth={0.5}
            />
            <text
              x={paybackX}
              y={zeroY - 22}
              textAnchor="middle"
              fill={annotation.fill}
              fontSize={annotation.fontSize}
              fontFamily={annotation.fontFamily}
              fontWeight={annotation.fontWeight}
            >
              {annotationText}
            </text>
          </AnimatedElement>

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

          {/* X-axis label */}
          <text
            x={innerWidth / 2}
            y={innerHeight + 36}
            textAnchor="middle"
            fill={axis.labelColor}
            fontSize={axis.labelFontSize}
            fontFamily={axis.labelFontFamily}
          >
            Months
          </text>
      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Month {data.month}</div>
            <div>Cumulative: {formatCurrency(data.cashFlow)}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
