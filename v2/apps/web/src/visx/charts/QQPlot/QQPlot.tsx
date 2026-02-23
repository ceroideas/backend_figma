import React from 'react';
import { scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getTheoretical, getSample, resolveData } from './QQPlot.data';
import type { QQDatum } from './QQPlot.data';
import { createQqStyles } from './QQPlot.styles';
import { createQQPlotMotion, dotVariants as __dotVariants_default, lineDrawVariants as __lineDrawVariants_default } from './QQPlot.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function QQPlot({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createQqStyles,
    createMotion: createQQPlotMotion,
    styleOverrides,
    motionOverrides,
  });
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const lineDrawVariants = (motionResult?.lineDrawVariants ?? __lineDrawVariants_default) as typeof __lineDrawVariants_default;

  const { qqData: __data, axisDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, dot, referenceLine } = mergedStyles;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ theoretical: number; sample: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({
    domain: axisDomain,
    range: [0, innerWidth],
    nice: true,
  });

  const yScale = scaleLinear({
    domain: axisDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  // Diagonal reference line (y = x)
  const refX1 = xScale(axisDomain[0]) ?? 0;
  const refY1 = yScale(axisDomain[0]) ?? 0;
  const refX2 = xScale(axisDomain[1]) ?? 0;
  const refY2 = yScale(axisDomain[1]) ?? 0;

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
        showGridColumns
        xAxisTitle="Theoretical Quantiles"
        yAxisTitle="Sample Quantiles"
        onLabelTooltip={onLabelTooltip}
      >
          {/* Diagonal reference line (y = x) */}
          <AnimatedElement
            animate={animate}
            element="line"
            x1={refX1}
            y1={refY1}
            x2={refX2}
            y2={refY2}
            stroke={referenceLine.color}
            strokeWidth={referenceLine.strokeWidth}
            strokeDasharray={referenceLine.strokeDasharray}
            opacity={referenceLine.opacity}
            variants={lineDrawVariants}
          />

          {/* QQ dots */}
          {__data.map((d, i) => {
            const cx = xScale(getTheoretical(d)) ?? 0;
            const cy = yScale(getSample(d)) ?? 0;

            return (
              <AnimatedElement
                key={`qq-${uid}-${i}`}
                animate={animate}
                element="circle"
                cx={cx}
                cy={cy}
                r={dot.radius}
                fill={dot.color}
                fillOpacity={dot.opacity}
                stroke={dot.stroke}
                strokeWidth={dot.strokeWidth}
                variants={dotVariants}
                custom={i}
                onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                  handleMouseMove(e, i, { theoretical: getTheoretical(d), sample: getSample(d) })
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: 'pointer' }}
              />
            );
          })}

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

      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Q-Q Point</div>
            <div>Theoretical: {data.theoretical.toFixed(3)}</div>
            <div>Sample: {data.sample.toFixed(3)}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
