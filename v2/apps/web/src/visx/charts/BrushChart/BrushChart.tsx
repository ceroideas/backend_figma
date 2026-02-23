import React, { useState, useRef, useCallback, useMemo } from 'react';
import { Group } from '@visx/group';
import { AreaClosed, LinePath, Bar } from '@visx/shape';
import { scaleLinear, scaleTime } from '@visx/scale';
import { LinearGradient } from '@visx/gradient';
import { curveMonotoneX } from '@visx/curve';
import { Brush } from '@visx/brush';
import type { Bounds } from '@visx/brush/lib/types';
import type BaseBrush from '@visx/brush/lib/BaseBrush';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { SmartAxisBottom, useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getX, getY, resolveData } from './BrushChart.data';
import type { BrushDatum } from './BrushChart.data';
import { createBrushStyles } from './BrushChart.styles';
import { withAlpha } from '@core/theme';
import { createBrushChartMotion, mainClipTransition as __mainClipTransition_default, brushClipTransition as __brushClipTransition_default, dotVariants as __dotVariants_default } from './BrushChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { ZoomControls } from '@core/components';

function formatValue(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
}

interface BrushTooltipData {
  label: string;
  value: number;
  chartX: number;
  chartY: number;
}

export function BrushChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createBrushStyles,
    createMotion: createBrushChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const mainClipTransition = motionResult?.mainClipTransition ?? __mainClipTransition_default;
  const brushClipTransition = motionResult?.brushClipTransition ?? __brushClipTransition_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const { brushData: __data, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<BrushTooltipData, number>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const brushRef = useRef<BaseBrush | null>(null);
  const [filteredDomain, setFilteredDomain] = useState<[Date, Date] | null>(null);

  const {
    margin,
    brushMargin,
    brushHeight,
    gapBetween,
    axis,
    grid,
  } = mergedStyles;

  const mainHeight = height - brushHeight - gapBetween;
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = mainHeight - margin.top - margin.bottom;
  const brushInnerW = width - brushMargin.left - brushMargin.right;
  const brushInnerH = brushHeight - brushMargin.top - brushMargin.bottom;

  const filteredData = useMemo(() => {
    if (!filteredDomain) return __data;
    return __data.filter((d) => d.date >= filteredDomain[0] && d.date <= filteredDomain[1]);
  }, [filteredDomain, __data]);

  const onBrushChange = useCallback((domain: Bounds | null) => {
    if (!domain) {
      setFilteredDomain(null);
      return;
    }
    setFilteredDomain([new Date(domain.x0), new Date(domain.x1)]);
  }, []);

  const onBrushReset = useCallback(() => {
    setFilteredDomain(null);
    brushRef.current?.reset();
  }, []);

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Scales for main chart (filtered)
  const xDomainMain = filteredDomain ?? xDomain;
  const yValues = filteredData.map(getY);
  const yDomainMain = [0, Math.max(...yValues, 1) * 1.1];

  const xScaleMain = scaleTime({ domain: xDomainMain, range: [0, innerWidth] });
  const yScaleMain = scaleLinear({ domain: yDomainMain, range: [innerHeight, 0], nice: true });

  // Scales for brush (always full data)
  const xScaleBrush = scaleTime({ domain: xDomain, range: [0, brushInnerW] });
  const yScaleBrush = scaleLinear({ domain: yDomain, range: [brushInnerH, 0] });

  const tickCount = Math.max(2, Math.floor(innerWidth / 100));

  const initialBrushPosition = filteredDomain
    ? { start: { x: xScaleBrush(filteredDomain[0]) }, end: { x: xScaleBrush(filteredDomain[1]) } }
    : undefined;

  const mainGradientId = `brush-main-grad-${uid}`;
  const miniGradientId = `brush-mini-grad-${uid}`;
  const mainClipId = `brush-main-clip-${uid}`;
  const miniClipId = `brush-mini-clip-${uid}`;

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
    <CartesianFrame
      width={width}
      height={height}
      margin={margin}
      xScale={xScaleMain}
      yScale={yScaleMain}
      axis={axis}
      grid={grid}
      useSmartAxis
      numTicksX={tickCount}
      tickFormatX={((v: unknown) => {
        const d = v as Date;
        return d.toLocaleDateString('en', { month: 'short', year: '2-digit' });
      }) as (v: unknown) => string}
      tickFormatY={((v: unknown) => formatValue(v as number)) as (v: unknown) => string}
      onLabelTooltip={onLabelTooltip}
    >
      <defs>
        <LinearGradient
          id={mainGradientId}
          from={mergedStyles.gradientFrom}
          to={mergedStyles.gradientTo}
          fromOpacity={mergedStyles.gradientFromOpacity}
          toOpacity={mergedStyles.gradientToOpacity}
        />
        <LinearGradient
          id={miniGradientId}
          from={mergedStyles.brushGradientFrom}
          to={mergedStyles.brushGradientTo}
          fromOpacity={mergedStyles.brushGradientFromOpacity}
          toOpacity={mergedStyles.brushGradientToOpacity}
        />
        <clipPath id={mainClipId}>
          <AnimatedElement
            animate={animate}
            element="rect"
            x={0}
            y={0}
            height={innerHeight + margin.top}
            width={innerWidth + margin.right}
            transition={mainClipTransition as any}
          />
        </clipPath>
        <clipPath id={miniClipId}>
          <AnimatedElement
            animate={animate}
            element="rect"
            x={0}
            y={0}
            height={brushInnerH + brushMargin.top}
            width={brushInnerW + brushMargin.right}
            transition={brushClipTransition as any}
          />
        </clipPath>
      </defs>

        <g clipPath={`url(#${mainClipId})`}>
          <AreaClosed
            data={filteredData}
            x={(d) => xScaleMain(getX(d)) ?? 0}
            y={(d) => yScaleMain(getY(d)) ?? 0}
            yScale={yScaleMain}
            curve={curveMonotoneX}
            fill={`url(#${mainGradientId})`}
          />
          <LinePath
            data={filteredData}
            x={(d) => xScaleMain(getX(d)) ?? 0}
            y={(d) => yScaleMain(getY(d)) ?? 0}
            curve={curveMonotoneX}
            stroke={mergedStyles.lineColor}
            strokeWidth={mergedStyles.lineWidth}
          />

          {/* Data dots (only when <= 24 visible points) */}
          {filteredData.length <= 24 &&
            filteredData.map((d, i) => (
              <AnimatedElement
                key={`dot-${d.label}`}
                animate={animate}
                element="circle"
                cx={xScaleMain(getX(d))}
                cy={yScaleMain(getY(d))}
                r={mergedStyles.dotRadius}
                fill={mergedStyles.dotColor}
                stroke={mergedStyles.dotStroke}
                strokeWidth={mergedStyles.dotStrokeWidth}
                variants={dotVariants}
                custom={i}
              />
            ))}
        </g>

        {/* Tooltip crosshair */}
        {hoveredKey != null && tooltipProps.tooltipData && (
          <>
            <line
              x1={tooltipProps.tooltipData.chartX}
              x2={tooltipProps.tooltipData.chartX}
              y1={0}
              y2={innerHeight}
              stroke={mergedStyles.crosshairColor}
              strokeWidth={1}
              strokeDasharray={mergedStyles.crosshairDash}
              pointerEvents="none"
            />
            <circle
              cx={tooltipProps.tooltipData.chartX}
              cy={tooltipProps.tooltipData.chartY}
              r={5}
              fill={mergedStyles.crosshairColor}
              stroke={mergedStyles.dotStroke}
              strokeWidth={2}
              pointerEvents="none"
            />
            {/* Tooltip label in SVG */}
            <g
              transform={`translate(${tooltipProps.tooltipData.chartX}, ${tooltipProps.tooltipData.chartY - 16})`}
              pointerEvents="none"
            >
              <rect
                x={-40}
                y={-20}
                width={80}
                height={22}
                rx={2}
                fill={withAlpha(tokens.colors.surface, 0.95)}
                stroke={tokens.colors.border}
                strokeWidth={1}
              />
              <text
                textAnchor="middle"
                y={-5}
                fill={tokens.colors.textPrimary}
                fontSize={11}
                fontFamily="'Inter', sans-serif"
              >
                {formatValue(tooltipProps.tooltipData.value)}
              </text>
            </g>
          </>
        )}

        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'cartesian',
            innerWidth,
            innerHeight,
            resolveX: (v) => {
              if (typeof v === 'string') return xScaleMain(new Date(v)) ?? null;
              return xScaleMain(new Date(v as number)) ?? null;
            },
            resolveY: (v) => yScaleMain(v) ?? null,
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

        {/* Hover overlay */}
        <Bar
          x={0}
          y={0}
          width={innerWidth}
          height={innerHeight}
          fill="transparent"
          onMouseMove={(event) => {
            const svgRect = (event.target as SVGElement).closest('svg')?.getBoundingClientRect();
            if (!svgRect) return;
            const x = event.clientX - svgRect.left - margin.left;
            const date = xScaleMain.invert(x);
            let closest: BrushDatum | undefined = filteredData[0];
            let minDist = Infinity;
            for (const d of filteredData) {
              const dist = Math.abs(d.date.getTime() - date.getTime());
              if (dist < minDist) {
                minDist = dist;
                closest = d;
              }
            }
            if (!closest) return;
            const chartX = xScaleMain(getX(closest));
            const chartY = yScaleMain(getY(closest));
            handleMouseMove(event, 0, {
              label: closest.label,
              value: getY(closest),
              chartX,
              chartY,
            });
          }}
          onMouseLeave={handleMouseLeave}
        />


      {/* Mini brush chart */}
      <Group left={brushMargin.left - margin.left} top={mainHeight + gapBetween + brushMargin.top - margin.top}>
        <g clipPath={`url(#${miniClipId})`}>
          <AreaClosed
            data={__data}
            x={(d) => xScaleBrush(getX(d)) ?? 0}
            y={(d) => yScaleBrush(getY(d)) ?? 0}
            yScale={yScaleBrush}
            curve={curveMonotoneX}
            fill={`url(#${miniGradientId})`}
          />
          <LinePath
            data={__data}
            x={(d) => xScaleBrush(getX(d)) ?? 0}
            y={(d) => yScaleBrush(getY(d)) ?? 0}
            curve={curveMonotoneX}
            stroke={mergedStyles.brushLineColor}
            strokeWidth={1}
            strokeOpacity={mergedStyles.brushLineOpacity}
          />
        </g>

        <SmartAxisBottom
          top={brushInnerH}
          scale={xScaleBrush}
          innerWidth={brushInnerW}
          innerHeight={brushInnerH}
          tickLength={0}
          stroke={axis.stroke}
          tickStroke={axis.tickStroke}
          hideAxisLine
          hideTicks
          tickLabelProps={{
            fill: axis.tickLabelColor,
            fontSize: 10,
            fontFamily: axis.tickLabelFontFamily,
            textAnchor: 'middle' as const,
            dy: '0.5em',
          }}
          tickFormat={(v: any) => {
            const d = v as Date;
            const m = d.getMonth();
            return m === 0 ? `${d.getFullYear()}` : '';
          }}
          numTicks={Math.min(__data.length, 12)}
          onLabelTooltip={onLabelTooltip}
        />

        <Brush
          xScale={xScaleBrush}
          yScale={yScaleBrush}
          width={brushInnerW}
          height={brushInnerH}
          innerRef={brushRef}
          margin={{ top: 0, bottom: 0, left: 0, right: 0 }}
          handleSize={8}
          resizeTriggerAreas={['left', 'right']}
          brushDirection="horizontal"
          initialBrushPosition={initialBrushPosition}
          onChange={onBrushChange}
          onClick={onBrushReset}
          selectedBoxStyle={{
            fill: mergedStyles.brushSelectionFill,
            stroke: mergedStyles.brushSelectionStroke,
            strokeWidth: 1,
          }}
          useWindowMoveEvents
          renderBrushHandle={(props) => <BrushHandle {...props} handleColor={mergedStyles.brushHandleColor} />}
        />
      </Group>
    </CartesianFrame>
    <AxisLabelTooltip tooltip={axisTooltip} />
    <ChartTooltip
      {...tooltipProps}
      tooltipStyle={tooltipStyle}
    >
      {(data) => (
        <>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
          <div>Revenue: {formatValue(data.value)}</div>
        </>
      )}
    </ChartTooltip>
    <ZoomControls isZoomed={!!filteredDomain} onReset={onBrushReset} />
    </div>
  );
}

function BrushHandle({
  x,
  height,
  isBrushActive,
  handleColor,
}: {
  x: number;
  height: number;
  isBrushActive: boolean;
  handleColor: string;
}) {
  const handleW = 8;
  const handleH = 16;
  if (!isBrushActive) return null;
  return (
    <Group left={x - handleW / 2} top={(height - handleH) / 2}>
      <rect
        width={handleW}
        height={handleH}
        rx={4}
        fill={handleColor}
        fillOpacity={0.85}
        stroke={handleColor}
        strokeWidth={1}
        style={{ cursor: 'ew-resize' }}
      />
      <line x1={3} x2={3} y1={5} y2={handleH - 5} stroke="white" strokeWidth={0.5} strokeOpacity={0.8} />
      <line x1={5} x2={5} y1={5} y2={handleH - 5} stroke="white" strokeWidth={0.5} strokeOpacity={0.8} />
    </Group>
  );
}
