import React from 'react';
import { Bar } from '@visx/shape';
import { scaleLinear } from '@visx/scale';
import { resolveData, getX } from './KagiChart.data';
import type { KagiSegment } from './KagiChart.data';
import { createKagiStyles } from './KagiChart.styles';
import { createKagiChartMotion, segmentVariants as __segmentVariants_default, connectorVariants as __connectorVariants_default } from './KagiChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useZoomableChart } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { ZoomControls } from '@core/components';
import { AxisZoomStrip } from '@core/components';
import { AnnotationLayer } from '@core/components';

interface TooltipData {
  segment: KagiSegment;
  index: number;
}

function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

export function KagiChart({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  onAnnotationMove,
  styleOverrides,
  motionOverrides,
  externalData,
}: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createKagiStyles,
    createMotion: createKagiChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const segmentVariants = (motionResult?.segmentVariants as typeof __segmentVariants_default) ?? __segmentVariants_default;
  const connectorVariants = (motionResult?.connectorVariants as typeof __connectorVariants_default) ?? __connectorVariants_default;

  const { kagiSegments: __data, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, yang, yin } = mergedStyles as ReturnType<typeof createKagiStyles>;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData>();

  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const fullXDomain: [number, number] = [xDomain[0], xDomain[1]];
  const zoom = useZoomableChart({ fullXDomain, innerWidth });
  const visibleData = zoom.filterData(__data, getX);

  const xScale = scaleLinear({
    domain: zoom.zoomDomain ?? xDomain,
    range: [0, innerWidth],
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  zoom.scalesRef.current = { xScale };

  const getSegmentStyle = (type: 'yang' | 'yin') =>
    type === 'yang' ? yang : yin;

  const resolver: CoordinateResolver = {
    coordSystem: 'cartesian',
    innerWidth,
    innerHeight,
    resolveX: (v) => xScale(v as number) ?? null,
    resolveY: (v) => yScale(v) ?? null,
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
        svgRef={zoom.zoomContainerRef as React.Ref<SVGSVGElement>}
        numTicksX={0}
        numTicksY={6}
        tickFormatY={((v: unknown) => `$${(v as number).toFixed(0)}`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
          {/* Kagi segments: vertical lines + horizontal connectors */}
          {visibleData.map((seg, i) => {
            const style = getSegmentStyle(seg.type);
            const cx = xScale(seg.x) ?? 0;
            const cy1 = yScale(seg.y1) ?? 0;
            const cy2 = yScale(seg.y2) ?? 0;

            // Horizontal connector to the next segment
            const nextSeg = visibleData[i + 1];
            let connector: React.ReactNode = null;

            if (nextSeg) {
              const nextStyle = getSegmentStyle(nextSeg.type);
              const nextCx = xScale(nextSeg.x) ?? 0;
              const connectorY = cy2;

              connector = (
                <AnimatedElement
                  animate={animate}
                  element="line"
                  key={`conn-${uid}-${i}`}
                  x1={cx}
                  y1={connectorY}
                  x2={nextCx}
                  y2={connectorY}
                  stroke={nextStyle.color}
                  strokeWidth={(mergedStyles as any).connector.strokeWidth}
                  fill="none"
                  variants={connectorVariants}
                  custom={i}
                />
              );
            }

            // Vertical segment line
            const verticalLine = (
              <AnimatedElement
                animate={animate}
                element="line"
                key={`seg-${uid}-${i}`}
                x1={cx}
                y1={cy1}
                x2={cx}
                y2={cy2}
                stroke={style.color}
                strokeWidth={style.strokeWidth}
                fill="none"
                variants={segmentVariants}
                custom={i}
              />
            );

            // Invisible wider hit area for tooltip interaction
            const hitArea = (
              <line
                key={`hit-${uid}-${i}`}
                x1={cx}
                y1={cy1}
                x2={cx}
                y2={cy2}
                stroke="transparent"
                strokeWidth={12}
                style={{ cursor: 'pointer' }}
                onMouseMove={(e) =>
                  handleMouseMove(e, i, { segment: seg, index: i })
                }
                onTouchStart={(e) =>
                  handleMouseMove(e, i, { segment: seg, index: i })
                }
                onMouseLeave={handleMouseLeave}
              />
            );

            return (
              <g key={`kagi-${uid}-${i}`}>
                {verticalLine}
                {connector}
                {hitArea}
              </g>
            );
          })}

          {/* Transparent overlay for general mouse leave + zoom wheel */}
          <Bar
            x={0}
            y={0}
            width={innerWidth}
            height={innerHeight}
            fill="transparent"
            onMouseLeave={handleMouseLeave}
            onWheel={zoom.handleZoomWheel as any}
          />

          {/* Zoom strip */}
          <AxisZoomStrip
            innerWidth={innerWidth}
            innerHeight={innerHeight}
            zoomDomain={zoom.zoomDomain}
            fullDomain={zoom.fullDomain!}
            onBrushEnd={zoom.handleStripBrush}
            onPan={zoom.handlePan}
            onReset={zoom.resetZoom}
          />

          {/* Annotations */}
          {annotations && annotations.length > 0 && (
            <AnnotationLayer
              annotations={annotations}
              resolver={resolver}
              animate={animate}
              editorActive={editorActive}
              selectedId={selectedAnnotationId}
              onSelect={onAnnotationSelect}
              onMove={onAnnotationMove}
            />
          )}
      </CartesianFrame>

      <AxisLabelTooltip tooltip={axisTooltip} />

      {/* Zoom controls */}
      <ZoomControls
        isZoomed={zoom.isZoomed}
        onReset={zoom.resetZoom}
        onZoomIn={zoom.zoomIn}
        onZoomOut={zoom.zoomOut}
        marginBottom={margin.bottom}
        marginRight={margin.right}
      />

      {/* Tooltip */}
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data: TooltipData) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              Segment {data.index + 1}
            </div>
            <div>
              <span style={{ color: tokens.colors.textMuted }}>Range: </span>
              {formatPrice(Math.min(data.segment.y1, data.segment.y2))}
              {' \u2013 '}
              {formatPrice(Math.max(data.segment.y1, data.segment.y2))}
            </div>
            <div>
              <span style={{ color: tokens.colors.textMuted }}>Direction: </span>
              {data.segment.y2 >= data.segment.y1 ? 'Up' : 'Down'}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
              <span
                style={{
                  display: 'inline-block',
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor:
                    data.segment.type === 'yang'
                      ? (mergedStyles as any).yang.color
                      : (mergedStyles as any).yin.color,
                }}
              />
              <span style={{ fontWeight: 500 }}>
                {data.segment.type === 'yang' ? 'Yang (bullish)' : 'Yin (bearish)'}
              </span>
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
