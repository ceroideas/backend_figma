import React from 'react';
import { scaleLinear, scaleSqrt } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, CartesianFrame, AnimatedElement } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getX, getY, getSize, getCategory, resolveData } from './ScatterPlot.data';
import { createScatterStyles } from './ScatterPlot.styles';
import type { CategoryKey } from './ScatterPlot.styles';
import { createScatterPlotMotion, dotVariants as __dotVariants_default } from './ScatterPlot.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { seriesPalette } from '@core/theme';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { InteractiveLegend } from '@core/components';
import type { LegendItem } from '@core/components';
import { useZoomableChart } from '@core/hooks';
import { AxisZoomStrip } from '@core/components';
import { ZoomControls } from '@core/components';

interface ScatterTooltipData {
  x: number;
  y: number;
  size: number;
  category: string;
}

export function ScatterPlot({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createScatterStyles,
    createMotion: createScatterPlotMotion,
    styleOverrides,
    motionOverrides,
  });
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const { scatterData: __data, categories, xDomain, yDomain, sizeDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, categories: catStyles, dot, legend } = mergedStyles;
  const categoryKeys = categories as CategoryKey[];
  const { isVisible, toggleSeries } = useSeriesToggle(categoryKeys);

  // Safe accessor for category styles — external data may have arbitrary keys
  const cs = (key: string, idx?: number) => {
    const s = catStyles[key as CategoryKey];
    if (s) return s;
    const i = idx ?? categoryKeys.indexOf(key as CategoryKey);
    return { label: key, color: seriesPalette[i % seriesPalette.length] };
  };

  const legendItems: LegendItem[] = categoryKeys.map((key, i) => ({
    key,
    label: cs(key, i).label,
    color: cs(key, i).color,
  }));

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<ScatterTooltipData>();

  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });
  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  const fullXDomain: [number, number] = [xDomain[0], xDomain[1]];
  const fullYDomain_: [number, number] = [yDomain[0], yDomain[1]];
  const { zoomDomain, isZoomed, resetZoom, handlePan, filterData, fullDomain: resolvedFullDomain, scalesRef, handleStripBrush, handleZoomWheel, zoomContainerRef, zoomIn, zoomOut } = useZoomableChart({ fullXDomain, fullYDomain: fullYDomain_, innerWidth });

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const zoomedXDomain = zoomDomain ? zoomDomain : xDomain;

  const xScale = scaleLinear({
    domain: zoomedXDomain,
    range: [0, innerWidth],
    nice: true,
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  scalesRef.current = { xScale, yScale };

  const sizeScale = scaleSqrt({
    domain: sizeDomain,
    range: [dot.minRadius, dot.maxRadius],
  });

  const displayData = filterData(__data, (d) => getX(d));

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }} onTouchStart={markTouch}>
        <CartesianFrame
          width={chartWidth}
          height={chartHeight}
          margin={margin}
          xScale={xScale}
          yScale={yScale}
          axis={axis}
          grid={grid}
          useSmartAxis
          svgRef={zoomContainerRef as React.Ref<SVGSVGElement>}
          numTicksX={5}
          numTicksY={5}
          showGridColumns
          onLabelTooltip={onLabelTooltip}
        >
            {/* Dots */}
            {displayData.filter((d) => isVisible(getCategory(d) as CategoryKey)).map((d, i) => {
              const cx = xScale(getX(d)) ?? 0;
              const cy = yScale(getY(d)) ?? 0;
              const r = sizeScale(getSize(d)) ?? dot.minRadius;
              const color = cs(getCategory(d)).color;
              const isHovered = hoveredIndex === i;

              return (
                <AnimatedElement
                  key={`dot-${uid}-${i}`}
                  animate={animate}
                  element="circle"
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={color}
                  fillOpacity={dot.opacity}
                  stroke={isHovered ? tokens.colors.surface : dot.stroke}
                  strokeWidth={isHovered ? 3 : dot.strokeWidth}
                  variants={dotVariants}
                  custom={i}
                  style={{ cursor: 'pointer', filter: isHovered ? tokens.shadows.dropShadow : 'none' }}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, i, { x: getX(d), y: getY(d), size: getSize(d), category: getCategory(d) })
                  }
                  onMouseLeave={handleMouseLeave}
                />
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

            {/* Invisible overlay for wheel zoom */}
            <rect
              x={0}
              y={0}
              width={innerWidth}
              height={innerHeight}
              fill="transparent"
              pointerEvents="all"
              style={{ pointerEvents: 'all' }}
              onWheel={handleZoomWheel}
            />

            {resolvedFullDomain && (
              <AxisZoomStrip
                innerWidth={innerWidth}
                innerHeight={innerHeight}
                zoomDomain={zoomDomain}
                fullDomain={resolvedFullDomain}
                onBrushEnd={handleStripBrush}
                onPan={handlePan}
                onReset={resetZoom}
              />
            )}
        </CartesianFrame>
        <ZoomControls isZoomed={isZoomed} onReset={resetZoom} onZoomIn={zoomIn} onZoomOut={zoomOut} marginBottom={margin.bottom} marginRight={margin.right} />
        <AxisLabelTooltip tooltip={axisTooltip} />

        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div><strong>X:</strong> {data.x}</div>
              <div><strong>Y:</strong> {data.y}</div>
              <div><strong>Size:</strong> {data.size}</div>
              <div><strong>Category:</strong> {data.category}</div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} shape="circle" />
    </div>
  );
}
