import React from 'react';
import { scaleLinear } from '@visx/scale';
import { AreaClosed, LinePath } from '@visx/shape';
import { curveNatural } from '@visx/curve';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getX, getY, resolveData } from './DensityChart.data';
import type { DensityPoint } from './DensityChart.data';
import { createDensityStyles } from './DensityChart.styles';
import { createDensityChartMotion, areaRevealVariants as __areaRevealVariants_default, rugVariants as __rugVariants_default } from './DensityChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function DensityChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createDensityStyles,
    createMotion: createDensityChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const areaRevealVariants = (motionResult?.areaRevealVariants ?? __areaRevealVariants_default) as typeof __areaRevealVariants_default;
  const rugVariants = (motionResult?.rugVariants ?? __rugVariants_default) as typeof __rugVariants_default;

  const { densityData: __data, rawData: __rawData, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ x: number; density: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const { margin, axis, grid, area, rug } = mergedStyles;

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
  });

  const clipId = `density-clip-${uid}`;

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
        numTicksX={6}
        onLabelTooltip={onLabelTooltip}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={0} y={0} width={innerWidth} height={innerHeight} />
          </clipPath>
        </defs>

          {/* Density area and line */}
          <AnimatedElement
            animate={animate}
            element="g"
            clipPath={`url(#${clipId})`}
            variants={areaRevealVariants}
          >
            <AreaClosed
              data={__data}
              x={(d) => xScale(getX(d)) ?? 0}
              y={(d) => yScale(getY(d)) ?? 0}
              yScale={yScale}
              fill={area.fill}
              fillOpacity={area.fillOpacity}
              curve={curveNatural}
            />
            <LinePath
              data={__data}
              x={(d) => xScale(getX(d)) ?? 0}
              y={(d) => yScale(getY(d)) ?? 0}
              stroke={area.stroke}
              strokeWidth={area.strokeWidth}
              curve={curveNatural}
            />
          </AnimatedElement>

          {/* Invisible overlay for tooltip interaction */}
          {__data.map((d, i) => {
            const px = xScale(getX(d)) ?? 0;
            const py = yScale(getY(d)) ?? 0;
            return (
              <rect
                key={`hover-${uid}-${i}`}
                x={px - (innerWidth / __data.length) / 2}
                y={0}
                width={innerWidth / __data.length}
                height={innerHeight}
                fill="transparent"
                onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                  handleMouseMove(e, i, { x: getX(d), density: getY(d) })
                }
                onMouseLeave={handleMouseLeave}
              />
            );
          })}

          {/* Rug plot ticks at bottom */}
          {__rawData.map((val, i) => {
            const rx = xScale(val) ?? 0;
            return (
              <AnimatedElement
                key={`rug-${uid}-${i}`}
                animate={animate}
                element="line"
                x1={rx}
                y1={innerHeight}
                x2={rx}
                y2={innerHeight - rug.height}
                stroke={rug.color}
                strokeWidth={rug.strokeWidth}
                opacity={0.5}
                variants={rugVariants}
                custom={i}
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Value: {data.x.toFixed(1)}</div>
            <div>Density: {data.density.toFixed(4)}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
