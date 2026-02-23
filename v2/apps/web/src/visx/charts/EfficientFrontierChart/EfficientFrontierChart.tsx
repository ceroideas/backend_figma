import React from 'react';
import { scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { LinePath } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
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
import type { CoordinateResolver } from '@core/types';
import { riskFreeRate, getRisk, getReturn, getName, resolveData } from './EfficientFrontierChart.data';
import type { PortfolioDatum } from './EfficientFrontierChart.data';
import { createEfficientFrontierStyles } from './EfficientFrontierChart.styles';
import { createEfficientFrontierChartMotion, dotVariants as __dotVariants_default, lineDrawVariants as __lineDrawVariants_default, cmlVariants as __cmlVariants_default } from './EfficientFrontierChart.motion';
import type { ChartProps, ExportRow } from '@core/types';

export function EfficientFrontierChart({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides,
  motionOverrides,
  externalData,
}: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createEfficientFrontierStyles,
    createMotion: createEfficientFrontierChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const lineDrawVariants = (motionResult?.lineDrawVariants ?? __lineDrawVariants_default) as typeof __lineDrawVariants_default;
  const cmlVariants = (motionResult?.cmlVariants ?? __cmlVariants_default) as typeof __cmlVariants_default;

  const { portfolioData: __data, frontierData, tangencyPortfolio: tangency, xDomain: resolvedXDomain, yDomain: resolvedYDomain, cmlPoints } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, dot, frontier, cml, label } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Zoom support — continuous numeric axes
  const fullXDomain: [number, number] = resolvedXDomain;
  const zoom = useZoomableChart({ fullXDomain, innerWidth });

  const xScale = scaleLinear({
    domain: zoom.zoomDomain ?? fullXDomain,
    range: [0, innerWidth],
    nice: true,
  });

  const yScale = scaleLinear({
    domain: resolvedYDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  zoom.scalesRef.current = { xScale };

  // Tooltip
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ name: string; risk: number; return_: number; isFrontier: boolean }>();

  // Axis label tooltips
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  // Legend entries
  const legendEntries = [
    { label: 'Portfolios', color: dot.color },
    { label: 'Efficient Frontier', color: frontier.stroke },
    { label: 'Capital Market Line', color: cml.stroke },
    { label: 'Tangency Portfolio', color: dot.tangencyColor },
  ];

  // Non-frontier portfolios
  const subOptimal = __data.filter((d) => !d.isFrontier);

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
        numTicksX={6}
        showGridColumns
        tickFormatX={((v: unknown) => `${Number(v)}%`) as (v: unknown) => string}
        tickFormatY={((v: unknown) => `${Number(v)}%`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
        {/* Legend at top */}
        <Group left={0} top={-14}>
          {legendEntries.map((entry, i) => {
            const xOff = i * (innerWidth / legendEntries.length);
            return (
              <g key={`legend-${uid}-${i}`} transform={`translate(${xOff}, 0)`}>
                <rect x={0} y={-4} width={10} height={10} rx={entry.label === 'Tangency Portfolio' ? 5 : 2} fill={entry.color} />
                <text
                  x={14}
                  y={5}
                  fontSize={10}
                  fontFamily={label.fontFamily}
                  fill={label.mutedColor}
                >
                  {entry.label}
                </text>
              </g>
            );
          })}
        </Group>

          {/* Capital Market Line */}
          <AnimatedElement
            animate={animate}
            element="line"
            x1={xScale(cmlPoints[0].risk)}
            y1={yScale(cmlPoints[0].return_)}
            x2={xScale(cmlPoints[1].risk)}
            y2={yScale(cmlPoints[1].return_)}
            stroke={cml.stroke}
            strokeWidth={cml.strokeWidth}
            strokeDasharray={cml.strokeDasharray}
            variants={cmlVariants}
          />

          {/* Efficient Frontier curve */}
          <LinePath
            data={frontierData}
            x={(d) => xScale(getRisk(d)) ?? 0}
            y={(d) => yScale(getReturn(d)) ?? 0}
            curve={curveMonotoneX}
          >
            {({ path }) => {
              const d = path(frontierData) || '';
              return (
                <AnimatedElement
                  animate={animate}
                  element="path"
                  d={d}
                  fill="none"
                  stroke={frontier.stroke}
                  strokeWidth={frontier.strokeWidth}
                  variants={lineDrawVariants}
                />
              );
            }}
          </LinePath>

          {/* Sub-optimal portfolio dots */}
          {subOptimal.map((datum, i) => {
            const cx = xScale(getRisk(datum)) ?? 0;
            const cy = yScale(getReturn(datum)) ?? 0;
            const isHovered = hoveredIndex === i;
            return (
              <AnimatedElement
                key={`dot-${uid}-${i}`}
                animate={animate}
                element="circle"
                cx={cx}
                cy={cy}
                r={isHovered ? dot.radius + 2 : dot.radius}
                fill={dot.color}
                opacity={isHovered ? 1 : dot.opacity}
                variants={dotVariants}
                custom={i}
                onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                  handleMouseMove(e, i, { name: getName(datum), risk: getRisk(datum), return_: getReturn(datum), isFrontier: false })
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: 'pointer' }}
              />
            );
          })}

          {/* Frontier dots */}
          {frontierData.map((datum, i) => {
            const cx = xScale(getRisk(datum)) ?? 0;
            const cy = yScale(getReturn(datum)) ?? 0;
            const isTangency = datum.isTangency;
            const globalIdx = subOptimal.length + i;
            const isHovered = hoveredIndex === globalIdx;
            return (
              <React.Fragment key={`frontier-dot-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="circle"
                  cx={cx}
                  cy={cy}
                  r={isTangency ? (isHovered ? dot.tangencyRadius + 2 : dot.tangencyRadius) : (isHovered ? dot.frontierRadius + 2 : dot.frontierRadius)}
                  fill={isTangency ? dot.tangencyColor : dot.frontierColor}
                  opacity={isHovered ? 1 : dot.frontierOpacity}
                  variants={dotVariants}
                  custom={globalIdx}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, globalIdx, { name: getName(datum), risk: getRisk(datum), return_: getReturn(datum), isFrontier: true })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
                {/* Label for tangency portfolio */}
                {isTangency && (
                  <text
                    x={cx + dot.tangencyRadius + 4}
                    y={cy - dot.tangencyRadius - 2}
                    fontSize={label.fontSize}
                    fontFamily={label.fontFamily}
                    fill={label.color}
                    fontWeight={600}
                    pointerEvents="none"
                  >
                    Tangency
                  </text>
                )}
              </React.Fragment>
            );
          })}

          {/* Risk-free rate marker */}
          <circle
            cx={xScale(0)}
            cy={yScale(riskFreeRate)}
            r={4}
            fill={cml.stroke}
            opacity={0.8}
          />
          <text
            x={(xScale(0) ?? 0) + 6}
            y={(yScale(riskFreeRate) ?? 0) - 6}
            fontSize={10}
            fontFamily={label.fontFamily}
            fill={label.mutedColor}
            pointerEvents="none"
          >
            Rf={riskFreeRate}%
          </text>

          {/* Zoom wheel handler */}
          <rect
            width={innerWidth}
            height={innerHeight}
            fill="transparent"
            pointerEvents="all"
            onWheel={zoom.handleZoomWheel}
          />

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

          {/* AxisZoomStrip */}
          <AxisZoomStrip
            innerWidth={innerWidth}
            innerHeight={innerHeight}
            zoomDomain={zoom.zoomDomain}
            fullDomain={zoom.fullDomain!}
            onBrushEnd={zoom.handleStripBrush}
            onPan={zoom.handlePan}
            onReset={zoom.resetZoom}
          />

      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ZoomControls
        isZoomed={zoom.isZoomed}
        onReset={zoom.resetZoom}
        onZoomIn={zoom.zoomIn}
        onZoomOut={zoom.zoomOut}
        marginBottom={margin.bottom}
        marginRight={margin.right}
      />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.name}</div>
            <div>Risk: {data.risk.toFixed(1)}%</div>
            <div>Return: {data.return_.toFixed(1)}%</div>
            {data.isFrontier && <div style={{ color: tokens.colors.series.blue, fontSize: 11, marginTop: 2 }}>On Efficient Frontier</div>}
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
