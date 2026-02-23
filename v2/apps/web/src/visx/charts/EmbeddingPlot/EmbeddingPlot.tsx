import React from 'react';
import { scaleLinear } from '@visx/scale';
import { voronoi } from '@visx/voronoi';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, CartesianFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { useChartLegend } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useZoomableChart } from '@core/hooks';
import { ZoomControls } from '@core/components';
import { AxisZoomStrip } from '@core/components';
import { getX, getY, getCluster, getLabel, resolveData } from './EmbeddingPlot.data';
import type { EmbeddingDatum } from './EmbeddingPlot.data';
import { createEmbeddingPlotStyles } from './EmbeddingPlot.styles';
import { createEmbeddingPlotMotion, dotVariants as __dotVariants_default } from './EmbeddingPlot.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import type { LegendItem } from '@core/components';

interface EmbeddingTooltipData {
  x: number;
  y: number;
  cluster: string;
  label?: string;
}

export function EmbeddingPlot({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createEmbeddingPlotStyles,
    createMotion: createEmbeddingPlotMotion,
    styleOverrides,
    motionOverrides,
  });
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;

  const { data: __data, clusters, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const clusterColors = mergedStyles.clusterColors as readonly string[];
  const { isVisible, toggleSeries } = useSeriesToggle(clusters);
  const { chartWidth, chartHeight } = useChartLegend({ width, height, position: 'top' });
  const { margin, axis, grid } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<EmbeddingTooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  const fullXDomain: [number, number] = [xDomain[0], xDomain[1]];
  const fullYDomain: [number, number] = [yDomain[0], yDomain[1]];
  const { zoomDomain, isZoomed, resetZoom, handlePan, filterData, fullDomain: resolvedFullDomain, handleStripBrush, handleZoomWheel, zoomContainerRef, scalesRef, zoomIn, zoomOut } = useZoomableChart({ fullXDomain, fullYDomain, innerWidth });

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const zoomedXDomain = zoomDomain ?? xDomain;
  const xScale = scaleLinear({ domain: zoomedXDomain, range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: yDomain, range: [innerHeight, 0] });

  scalesRef.current = { xScale, yScale };

  const visibleData = filterData(
    __data.filter((d) => isVisible(getCluster(d))),
    (d) => getX(d),
  );

  // Voronoi for nearest-point tooltip
  const voronoiLayout = React.useMemo(() => {
    return voronoi<EmbeddingDatum>({
      x: (d) => xScale(getX(d)),
      y: (d) => yScale(getY(d)),
      width: innerWidth,
      height: innerHeight,
    })(visibleData);
  }, [visibleData, xScale, yScale, innerWidth, innerHeight]);

  const handleTooltip = React.useCallback((event: React.MouseEvent<SVGRectElement>) => {
    const svg = event.currentTarget.ownerSVGElement;
    if (!svg) return;
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const ctm = svg.getScreenCTM()?.inverse();
    if (!ctm) return;
    const svgPoint = point.matrixTransform(ctm);
    const chartX = svgPoint.x - margin.left;
    const chartY = svgPoint.y - margin.top;

    const closest = voronoiLayout.find(chartX, chartY, 30);
    if (closest && closest.data) {
      const d = closest.data;
      const idx = visibleData.indexOf(d);
      handleMouseMove(event, idx, {
        x: getX(d),
        y: getY(d),
        cluster: getCluster(d),
        label: getLabel(d),
      });
    } else {
      handleMouseLeave();
    }
  }, [voronoiLayout, visibleData, margin.left, margin.top, handleMouseMove, handleMouseLeave]);

  const clusterColorMap = React.useMemo(() => {
    const map: Record<string, string> = {};
    clusters.forEach((c, i) => { map[c] = clusterColors[i % clusterColors.length]; });
    return map;
  }, [clusters, clusterColors]);

  const legendItems: LegendItem[] = clusters.map((cluster, i) => ({
    key: cluster,
    label: cluster,
    color: clusterColors[i % clusterColors.length],
    shape: 'circle' as const,
  }));

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} position="top" />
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
        showGridColumns
        numTicksX={5}
        numTicksY={5}
        tickFormatX={(v) => `${v}`}
        tickFormatY={(v) => `${v}`}
        onLabelTooltip={onLabelTooltip}
      >
        {/* Dots */}
        {visibleData.map((d, i) => {
          const cx = xScale(getX(d));
          const cy = yScale(getY(d));
          const color = clusterColorMap[getCluster(d)] ?? clusterColors[0];
          const isHovered = hoveredIndex === i;

          return (
            <AnimatedElement
              key={`dot-${uid}-${i}`}
              animate={animate}
              element="circle"
              cx={cx}
              cy={cy}
              r={isHovered ? mergedStyles.hoverDot.r : mergedStyles.dot.r}
              fill={color}
              fillOpacity={isHovered ? mergedStyles.hoverDot.fillOpacity : mergedStyles.dot.fillOpacity}
              stroke={isHovered ? color : mergedStyles.dot.stroke}
              strokeWidth={isHovered ? mergedStyles.hoverDot.strokeWidth : mergedStyles.dot.strokeWidth}
              variants={dotVariants}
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
            resolveX: (v) => xScale(Number(v)) ?? null,
            resolveY: (v) => yScale(Number(v)) ?? null,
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

        {/* Mouse overlay */}
        <rect
          x={0} y={0}
          width={innerWidth}
          height={innerHeight}
          fill="transparent"
          pointerEvents="all"
          onMouseMove={handleTooltip}
          onMouseLeave={handleMouseLeave}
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

      <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
        {(td) => (
          <>
            {td.label && <div style={{ fontWeight: 600, marginBottom: 4 }}>{td.label}</div>}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
              <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', backgroundColor: clusterColorMap[td.cluster] }} />
              <span style={{ fontWeight: 500 }}>{td.cluster}</span>
            </div>
            <div style={{ fontSize: 11, color: tokens.colors.textMuted }}>
              ({td.x.toFixed(2)}, {td.y.toFixed(2)})
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
