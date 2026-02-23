import React from 'react';
import { scaleLinear, scaleBand } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { priceLevels, BOX_SIZE_VALUE, resolveData } from './PointFigureChart.data';
import { createPointFigureStyles } from './PointFigureChart.styles';
import { createPointFigureChartMotion, symbolVariants as __symbolVariants_default } from './PointFigureChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface TooltipData {
  type: 'X' | 'O';
  low: number;
  high: number;
  boxes: number;
}

export function PointFigureChart({
  width,
  height,
  animate = true,
  annotations, editorActive, selectedAnnotationId, onAnnotationSelect,
  styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createPointFigureStyles,
    createMotion: createPointFigureChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const symbolVariants = (motionResult?.symbolVariants ?? __symbolVariants_default) as typeof __symbolVariants_default;
  const { pnfColumns: __data, priceMin, priceMax } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, xColor, oColor, symbol } = mergedStyles;
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // X scale: one band per column
  const colDomain = __data.map((_, i) => i);
  const xScale = scaleBand<number>({
    domain: colDomain,
    range: [0, innerWidth],
    padding: 0.15,
  });

  // Y scale: price levels (inverted so higher price = higher on chart)
  const yScale = scaleLinear<number>({
    domain: [priceMin - BOX_SIZE_VALUE, priceMax + BOX_SIZE_VALUE],
    range: [innerHeight, 0],
  });

  const colWidth = xScale.bandwidth();
  // Compute symbol size from the box height in pixels
  const boxPixelHeight = Math.abs(
    (yScale(priceMin) ?? 0) - (yScale(priceMin + BOX_SIZE_VALUE) ?? 0),
  );
  const symbolSize = Math.min(colWidth, boxPixelHeight) * 0.75;
  const circleRadius = symbolSize * 0.4;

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
        onLabelTooltip={onLabelTooltip}
        tickFormatY={((v: unknown) => `$${v}`) as (v: unknown) => string}
        numTicksY={Math.ceil(priceLevels.length / 2)}
      >
          {/* P&F columns */}
          {__data.map((col) => {
            const colX = xScale(col.col) ?? 0;
            const centerX = colX + colWidth / 2;

            return (
              <g
                key={`col-${uid}-${col.col}`}
                onMouseMove={(e: React.MouseEvent<SVGGElement>) =>
                  handleMouseMove(e, col.col, {
                    type: col.type,
                    low: col.low,
                    high: col.high,
                    boxes: col.boxes.length,
                  })
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: 'pointer' }}
              >
                {col.boxes.map((price, boxIdx) => {
                  // Center the symbol in the box
                  const boxTop = yScale(price + BOX_SIZE_VALUE) ?? 0;
                  const boxBottom = yScale(price) ?? 0;
                  const boxCenterY = (boxTop + boxBottom) / 2;

                  if (col.type === 'X') {
                    // Draw X as two crossing lines
                    const half = symbolSize / 2;
                    const x1a = centerX - half;
                    const y1a = boxCenterY - half;
                    const x2a = centerX + half;
                    const y2a = boxCenterY + half;
                    const x1b = centerX + half;
                    const y1b = boxCenterY - half;
                    const x2b = centerX - half;
                    const y2b = boxCenterY + half;

                    return (
                      <AnimatedElement
                        key={`x-${uid}-${col.col}-${price}`}
                        animate={animate}
                        element="g"
                        variants={symbolVariants}
                        custom={[col.col, boxIdx]}
                      >
                        <line
                          x1={x1a}
                          y1={y1a}
                          x2={x2a}
                          y2={y2a}
                          stroke={xColor}
                          strokeWidth={symbol.strokeWidth}
                          strokeLinecap="round"
                        />
                        <line
                          x1={x1b}
                          y1={y1b}
                          x2={x2b}
                          y2={y2b}
                          stroke={xColor}
                          strokeWidth={symbol.strokeWidth}
                          strokeLinecap="round"
                        />
                      </AnimatedElement>
                    );
                  } else {
                    // Draw O as unfilled circle
                    return (
                      <AnimatedElement
                        key={`o-${uid}-${col.col}-${price}`}
                        animate={animate}
                        element="circle"
                        cx={centerX}
                        cy={boxCenterY}
                        r={circleRadius}
                        fill="none"
                        stroke={oColor}
                        strokeWidth={symbol.strokeWidth}
                        variants={symbolVariants}
                        custom={[col.col, boxIdx]}
                      />
                    );
                  }
                })}
              </g>
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                if (typeof v === 'number') {
                  const bandX = xScale(v);
                  return bandX != null ? bandX + colWidth / 2 : null;
                }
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
              {data.type === 'X' ? 'Bullish (X)' : 'Bearish (O)'}
            </div>
            <div>
              <span style={{ color: tokens.colors.textMuted }}>Range:</span> ${data.low} &ndash; ${data.high}
            </div>
            <div>
              <span style={{ color: tokens.colors.textMuted }}>Boxes:</span> {data.boxes}
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
