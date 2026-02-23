import React, { useId, useState } from 'react';
import { scaleLinear } from '@visx/scale';
import { motion } from 'framer-motion';
import { useTooltip, TooltipWithBounds } from '@visx/tooltip';
import { localPoint } from '@visx/event';
import { BRICK_SIZE_VALUE, resolveData } from './RenkoChart.data';
import { createRenkoStyles } from './RenkoChart.styles';
import { useTheme } from '@core/theme';
import { getTooltipStyles } from '@core/theme';
import { createRenkoChartMotion, brickVariants as __brickVariants_default } from './RenkoChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import { deepMerge } from '@core/utils';
import { CartesianFrame } from '@core/components';
import { useChartInView } from '@core/motion';

interface RenkoTooltipData {
  direction: 'up' | 'down';
  price: number;
  brickNumber: number;
}

function formatPrice(price: number): string {
  return `$${price.toFixed(0)}`;
}

export function RenkoChart({
  width,
  height,
  animate = true,
  styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, chartTheme } = useTheme();
  const inView = useChartInView();
  const __styles = React.useMemo(() => createRenkoStyles(tokens, chartTheme), [tokens, chartTheme]);
  const __motionResult = React.useMemo(
    () => motionOverrides ? createRenkoChartMotion(motionOverrides as Record<string, unknown>) : null,
    [motionOverrides],
  );
  const brickVariants = __motionResult?.brickVariants ?? __brickVariants_default;
  const { renkoBricks: __data, colDomain, rowDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const uid = useId();
  const mergedStyles = styleOverrides ? deepMerge(__styles, styleOverrides) : __styles;
  const tooltipStyle = React.useMemo(() => getTooltipStyles(chartTheme), [chartTheme]);
  const { margin, axis, grid, brick } = mergedStyles;
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const {
    tooltipData,
    tooltipLeft,
    tooltipTop,
    tooltipOpen,
    showTooltip,
    hideTooltip,
  } = useTooltip<RenkoTooltipData>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const numCols = colDomain[1] - colDomain[0];
  const numRows = rowDomain[1] - rowDomain[0];

  // Compute brick size so bricks are square, constrained by available space
  const brickW = Math.min(innerWidth / numCols, innerHeight / numRows);
  const brickH = brickW;

  // Center the chart within the available area
  const chartWidth = brickW * numCols;
  const chartHeight = brickH * numRows;
  const offsetX = (innerWidth - chartWidth) / 2;
  const offsetY = (innerHeight - chartHeight) / 2;

  const xScale = scaleLinear({
    domain: colDomain,
    range: [offsetX, offsetX + chartWidth],
  });

  const yScale = scaleLinear({
    domain: rowDomain,
    range: [offsetY + chartHeight, offsetY],
  });

  // Price scale for the axis: map row values to price values
  const priceScale = scaleLinear({
    domain: [
      rowDomain[0] * BRICK_SIZE_VALUE,
      rowDomain[1] * BRICK_SIZE_VALUE,
    ],
    range: [offsetY + chartHeight, offsetY],
  });

  const handleMouseMove = (
    event: React.MouseEvent<SVGRectElement>,
    index: number,
    d: RenkoTooltipData,
  ) => {
    const point = localPoint(event);
    if (!point) return;
    setHoveredIndex(index);
    showTooltip({
      tooltipData: d,
      tooltipLeft: point.x + 10,
      tooltipTop: point.y - 10,
    });
  };

  const handleMouseLeave = () => {
    setHoveredIndex(null);
    hideTooltip();
  };

  return (
    <div style={{ position: 'relative' }}>
      <CartesianFrame
        width={width}
        height={height}
        margin={margin}
        xScale={xScale}
        yScale={priceScale}
        axis={axis}
        grid={grid}
        numTicksY={6}
        tickFormatY={((v: unknown) => formatPrice(v as number)) as (v: unknown) => string}
      >
          {/* Renko bricks */}
          {__data.map((d, i) => {
            const x = xScale(d.col);
            // For up bricks, the brick sits at the row level;
            // for down bricks, the brick sits one row below (visually)
            const y =
              d.direction === 'up'
                ? yScale(d.row)
                : yScale(d.row);
            const fill = d.direction === 'up' ? brick.up : brick.down;
            const stroke =
              d.direction === 'up' ? brick.upStroke : brick.downStroke;
            const isHovered = hoveredIndex === i;

            return animate ? (
              <motion.rect
                key={`brick-${uid}-${i}`}
                x={x}
                y={y}
                width={Math.max(0, brickW - 1)}
                height={Math.max(0, brickH)}
                rx={brick.borderRadius}
                fill={fill}
                stroke={isHovered ? tokens.colors.textPrimary : stroke}
                strokeWidth={isHovered ? 2 : brick.strokeWidth}
                opacity={isHovered ? 1 : brick.opacity}
                variants={brickVariants}
                initial="hidden"
                animate={inView ? 'visible' : 'hidden'}
                custom={i}
                onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                  handleMouseMove(e, i, {
                    direction: d.direction,
                    price: d.price,
                    brickNumber: i + 1,
                  })
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: 'pointer' }}
              />
            ) : (
              <rect
                key={`brick-${uid}-${i}`}
                x={x}
                y={y}
                width={Math.max(0, brickW - 1)}
                height={Math.max(0, brickH)}
                rx={brick.borderRadius}
                fill={fill}
                stroke={isHovered ? tokens.colors.textPrimary : stroke}
                strokeWidth={isHovered ? 2 : brick.strokeWidth}
                opacity={isHovered ? 1 : brick.opacity}
                onMouseMove={(e) =>
                  handleMouseMove(e, i, {
                    direction: d.direction,
                    price: d.price,
                    brickNumber: i + 1,
                  })
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: 'pointer' }}
              />
            );
          })}
      </CartesianFrame>
      {tooltipOpen && tooltipData && (
        <TooltipWithBounds
          left={tooltipLeft}
          top={tooltipTop}
          style={tooltipStyle}
        >
          <div style={{ fontWeight: 600, marginBottom: 4 }}>
            Brick #{tooltipData.brickNumber}
          </div>
          <div>
            <span style={{ color: tokens.colors.textMuted }}>Direction:</span>{' '}
            <span
              style={{
                color:
                  tooltipData.direction === 'up'
                    ? brick.up
                    : brick.down,
                fontWeight: 600,
              }}
            >
              {tooltipData.direction === 'up' ? 'Up' : 'Down'}
            </span>
          </div>
          <div>
            <span style={{ color: tokens.colors.textMuted }}>Price:</span>{' '}
            {formatPrice(tooltipData.price)}
          </div>
        </TooltipWithBounds>
      )}
    </div>
  );
}
