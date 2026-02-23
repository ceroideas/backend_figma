import React from 'react';
import { scaleLinear, scaleSqrt } from '@visx/scale';
import { Text } from '@visx/text';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getGdpPerCapita, getLifeExpectancy, getPopulation, getContinent, getCountry, resolveData } from './BubbleChart.data';
import { createBubbleStyles } from './BubbleChart.styles';
import type { ContinentKey } from './BubbleChart.styles';
import { createBubbleChartMotion, bubbleVariants as __bubbleVariants_default } from './BubbleChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { InteractiveLegend } from '@core/components';
import type { LegendItem } from '@core/components';
import { useZoomableChart } from '@core/hooks';
import { AxisZoomStrip } from '@core/components';
import { ZoomControls } from '@core/components';

interface BubbleTooltipData {
  country: string;
  gdpPerCapita: number;
  lifeExpectancy: number;
  population: number;
  continent: string;
}

export function BubbleChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createBubbleStyles,
    createMotion: createBubbleChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const bubbleVariants = (motionResult?.bubbleVariants ?? __bubbleVariants_default) as typeof __bubbleVariants_default;
  const { bubbleData: __data, continents, gdpDomain, lifeExpectancyDomain, populationDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, continents: continentStyles, bubble, label } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<BubbleTooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });
  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  const fullXDomain: [number, number] = [gdpDomain[0], gdpDomain[1]];
  const { zoomDomain, isZoomed, resetZoom, handlePan, filterData, fullDomain: resolvedFullDomain, scalesRef, handleStripBrush, handleZoomWheel, zoomContainerRef, zoomIn, zoomOut } = useZoomableChart({ fullXDomain, fullYDomain: lifeExpectancyDomain as [number, number], innerWidth });

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const zoomedXDomain = zoomDomain ? zoomDomain : gdpDomain;

  const xScale = scaleLinear({
    domain: zoomedXDomain,
    range: [0, innerWidth],
    nice: true,
  });

  const yScale = scaleLinear({
    domain: lifeExpectancyDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  scalesRef.current = { xScale, yScale };

  const sizeScale = scaleSqrt({
    domain: populationDomain,
    range: [bubble.minRadius, bubble.maxRadius],
  });

  const displayData = filterData(__data, (d) => getGdpPerCapita(d));

  const continentKeys = continents as ContinentKey[];
  const { isVisible, visibleKeys, toggleSeries } = useSeriesToggle(continentKeys);
  const legendItems: LegendItem[] = continentKeys.map((key) => ({
    key,
    label: continentStyles[key].label,
    color: continentStyles[key].color,
  }));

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
          showGridColumns
          onLabelTooltip={onLabelTooltip}
        >
            {/* Bubbles — keyed on visibleKeys to re-trigger animations on toggle */}
            <g key={`bubbles-${visibleKeys.join('-')}`}>
            {displayData.filter((d) => isVisible(getContinent(d) as ContinentKey)).map((d, i) => {
              const cx = xScale(getGdpPerCapita(d)) ?? 0;
              const cy = yScale(getLifeExpectancy(d)) ?? 0;
              const r = sizeScale(getPopulation(d)) ?? bubble.minRadius;
              const color = continentStyles[getContinent(d) as ContinentKey]?.color ?? continentStyles.Asia.color;
              const isHovered = hoveredIndex === i;
              const showLabel = r >= label.minRadiusForLabel;

              return (
                <g key={`bubble-${uid}-${getCountry(d)}`}>
                  <AnimatedElement
                    animate={animate}
                    element="circle"
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill={color}
                    fillOpacity={bubble.opacity}
                    stroke={isHovered ? tokens.colors.surface : bubble.stroke}
                    strokeWidth={isHovered ? 3 : bubble.strokeWidth}
                    variants={bubbleVariants}
                    custom={i}
                    style={{ cursor: 'pointer', filter: isHovered ? tokens.shadows.dropShadowLg : 'none' }}
                    onMouseMove={(e: React.MouseEvent) =>
                      handleMouseMove(e, i, {
                        country: getCountry(d),
                        gdpPerCapita: getGdpPerCapita(d),
                        lifeExpectancy: getLifeExpectancy(d),
                        population: getPopulation(d),
                        continent: getContinent(d),
                      })
                    }
                    onMouseLeave={handleMouseLeave}
                  />
                  {showLabel && (
                    <Text
                      x={cx}
                      y={cy}
                      fontSize={label.fontSize}
                      fontFamily={label.fontFamily}
                      fill={label.fill}
                      textAnchor="middle"
                      verticalAnchor="middle"
                      pointerEvents="none"
                    >
                      {getCountry(d)}
                    </Text>
                  )}
                </g>
              );
            })}
            </g>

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
        <AxisLabelTooltip tooltip={axisTooltip} />
        <ZoomControls isZoomed={isZoomed} onReset={resetZoom} onZoomIn={zoomIn} onZoomOut={zoomOut} marginBottom={margin.bottom} marginRight={margin.right} />
        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.country}</div>
              <div>GDP per Capita: ${data.gdpPerCapita.toLocaleString()}</div>
              <div>Life Expectancy: {data.lifeExpectancy.toFixed(1)} years</div>
              <div>Population: {(data.population / 1000000).toFixed(1)}M</div>
              <div>Continent: {data.continent}</div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} shape="circle" position="right" />
    </div>
  );
}
