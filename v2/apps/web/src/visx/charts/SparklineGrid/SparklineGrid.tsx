import React, { useCallback } from 'react';
import { LinePath, AreaClosed } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { localPoint } from '@visx/event';
import { bisector } from 'd3-array';
import { getMonth, getValue, getTrendDirection, getCurrentValue, formatValue, resolveData } from './SparklineGrid.data';
import type { SparklinePoint, KPIDatum } from './SparklineGrid.data';
import { createSparklineGridStyles } from './SparklineGrid.styles';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { createSparklineGridMotion, pathVariants as __pathVariants_default, pathTransition as __pathTransition_default, areaVariants as __areaVariants_default } from './SparklineGrid.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const bisectMonth = bisector<SparklinePoint, number>((d) => d.month).left;

export function SparklineGrid({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createSparklineGridStyles,
    createMotion: createSparklineGridMotion,
    styleOverrides,
    motionOverrides,
  });
  const pathVariants = (motionResult?.pathVariants ?? __pathVariants_default) as typeof __pathVariants_default;
  const pathTransition = (motionResult?.pathTransition ?? __pathTransition_default) as typeof __pathTransition_default;
  const areaVariants = (motionResult?.areaVariants ?? __areaVariants_default) as typeof __areaVariants_default;
  const __data: KPIDatum[] = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined).kpiData,
    [externalData],
  );
  const { margin, grid, cell, label, value: valueStyle, sparkline, colors } = mergedStyles;

  const { tooltipProps, showTooltip, hideTooltip } =
    useChartTooltip<{ kpiName: string; month: string; value: number }, string>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Calculate cell dimensions
  const cellWidth = (innerWidth - grid.gap * (grid.cols - 1)) / grid.cols;
  const cellHeight = (innerHeight - grid.gap * (grid.rows - 1)) / grid.rows;

  // Calculate sparkline chart area within each cell
  const sparklineWidth = cellWidth - cell.padding.left - cell.padding.right;
  const sparklineHeight = cellHeight - cell.padding.top - cell.padding.bottom - valueStyle.fontSize - 8;

  if (sparklineWidth <= 0 || sparklineHeight <= 0) return null;

  const handleCellMouseMove = useCallback(
    (
      event: React.MouseEvent<SVGRectElement>,
      kpi: KPIDatum,
      xScale: ReturnType<typeof scaleLinear<number>>,
    ) => {
      const svgPoint = localPoint(event);
      if (!svgPoint) return;

      // Convert mouse x position to month value via the scale
      const x0 = xScale.invert(svgPoint.x);
      const index = bisectMonth(kpi.data, x0, 1);
      const d0 = kpi.data[index - 1];
      const d1 = kpi.data[index];
      // Pick whichever point is closer
      let nearest = d0;
      if (d1 && d0) {
        nearest = x0 - getMonth(d0) > getMonth(d1) - x0 ? d1 : d0;
      }
      if (!nearest) return;

      // Use the original event coordinates relative to the outer container for tooltip positioning
      const containerPoint = localPoint(event.currentTarget.ownerSVGElement!, event);
      if (!containerPoint) return;

      showTooltip({
        tooltipData: {
          kpiName: kpi.name,
          month: MONTH_NAMES[getMonth(nearest) - 1] ?? `Month ${getMonth(nearest)}`,
          value: getValue(nearest),
        },
        tooltipLeft: containerPoint.x,
        tooltipTop: containerPoint.y - 12,
      });
    },
    [showTooltip],
  );

  const handleCellMouseLeave = useCallback(() => {
    hideTooltip();
  }, [hideTooltip]);

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {__data.map((kpi, index) => {
            const row = Math.floor(index / grid.cols);
            const col = index % grid.cols;
            const x = col * (cellWidth + grid.gap);
            const y = row * (cellHeight + grid.gap);

            const trend = getTrendDirection(kpi);
            const currentValue = getCurrentValue(kpi);
            const color = colors[trend];

            // Build scales for this sparkline
            const values = kpi.data.map(getValue);
            const xScale = scaleLinear({
              domain: [1, kpi.data.length],
              range: [0, sparklineWidth],
            });
            const yScale = scaleLinear({
              domain: [Math.min(...values) * 0.95, Math.max(...values) * 1.05],
              range: [sparklineHeight, 0],
            });

            return (
              <Group key={`kpi-${uid}-${index}`} left={x} top={y}>
                {/* Cell background */}
                <rect
                  width={cellWidth}
                  height={cellHeight}
                  fill={cell.background}
                  stroke={cell.border}
                  strokeWidth={cell.borderWidth}
                />

                {/* KPI name (top-left) */}
                <text
                  x={cell.padding.left}
                  y={cell.padding.top}
                  dy="0.75em"
                  fontSize={label.fontSize}
                  fontFamily={label.fontFamily}
                  fontWeight={label.fontWeight}
                  fill={label.color}
                >
                  {kpi.name}
                </text>

                {/* Current value (top-right) */}
                <text
                  x={cellWidth - cell.padding.right}
                  y={cell.padding.top}
                  dy="0.75em"
                  fontSize={valueStyle.fontSize}
                  fontFamily={valueStyle.fontFamily}
                  fontWeight={valueStyle.fontWeight}
                  fill={valueStyle.color}
                  textAnchor="end"
                >
                  {formatValue(kpi.name, currentValue)}
                </text>

                {/* Sparkline chart area */}
                <Group
                  left={cell.padding.left}
                  top={cell.padding.top + valueStyle.fontSize + 8}
                >
                  {/* Area fill beneath line */}
                  <AreaClosed
                    data={kpi.data}
                    x={(d) => xScale(getMonth(d)) ?? 0}
                    y={(d) => yScale(getValue(d)) ?? 0}
                    yScale={yScale}
                    curve={curveMonotoneX}
                  >
                    {({ path }) => {
                      const d = path(kpi.data) || '';
                      return (
                        <AnimatedElement
                          animate={animate}
                          element="path"
                          d={d}
                          fill={color}
                          fillOpacity={sparkline.areaOpacity}
                          variants={areaVariants}
                          custom={index}
                        />
                      );
                    }}
                  </AreaClosed>

                  {/* Line path */}
                  <LinePath
                    data={kpi.data}
                    x={(d) => xScale(getMonth(d)) ?? 0}
                    y={(d) => yScale(getValue(d)) ?? 0}
                    curve={curveMonotoneX}
                  >
                    {({ path }) => {
                      const d = path(kpi.data) || '';
                      return (
                        <AnimatedElement
                          animate={animate}
                          element="path"
                          d={d}
                          fill="none"
                          stroke={color}
                          strokeWidth={sparkline.strokeWidth}
                          variants={pathVariants}
                          transition={pathTransition(index)}
                        />
                      );
                    }}
                  </LinePath>

                  {/* Tooltip hover indicator dot */}
                  {tooltipProps.tooltipOpen && tooltipProps.tooltipData && tooltipProps.tooltipData.kpiName === kpi.name && (() => {
                    const hoveredMonth = MONTH_NAMES.indexOf(tooltipProps.tooltipData.month) + 1;
                    const hoveredPoint = kpi.data.find((d) => getMonth(d) === hoveredMonth);
                    if (!hoveredPoint) return null;
                    return (
                      <circle
                        cx={xScale(getMonth(hoveredPoint))}
                        cy={yScale(getValue(hoveredPoint))}
                        r={3}
                        fill={color}
                        stroke={tokens.colors.surface}
                        strokeWidth={1.5}
                        pointerEvents="none"
                      />
                    );
                  })()}

                  {/* Transparent overlay for mouse interaction */}
                  <rect
                    width={sparklineWidth}
                    height={sparklineHeight}
                    fill="transparent"
                    style={{ cursor: 'crosshair' }}
                    onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                      handleCellMouseMove(e, kpi, xScale)
                    }
                    onMouseLeave={handleCellMouseLeave}
                  />
                </Group>
              </Group>
            );
          })}
          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                if (typeof v === 'number') return (v / innerWidth) * innerWidth;
                return null;
              },
              resolveY: (v) => {
                if (typeof v === 'number') return v;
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
        </Group>
      </svg>
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.kpiName}</div>
            <div>{data.month}: {formatValue(data.kpiName, data.value)}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
