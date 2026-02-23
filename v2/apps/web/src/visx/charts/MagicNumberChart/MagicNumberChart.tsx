import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { LinePath } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { AnnotationLayer } from '@core/components';
import { magicDomain, resolveData } from './MagicNumberChart.data';
import type { MagicNumberDatum } from './MagicNumberChart.data';
import { createMagicNumberStyles } from './MagicNumberChart.styles';
import { createMagicNumberChartMotion, barVariants as __barVariants_default, lineVariants as __lineVariants_default, lineTransition as __lineTransition_default, dotVariants as __dotVariants_default, annotationVariants as __annotationVariants_default } from './MagicNumberChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';

export function MagicNumberChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createMagicNumberStyles,
    createMotion: createMagicNumberChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const lineVariants = (motionResult?.lineVariants ?? __lineVariants_default) as typeof __lineVariants_default;
  const lineTransition = (motionResult?.lineTransition ?? __lineTransition_default) as typeof __lineTransition_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const annotationVariants = (motionResult?.annotationVariants ?? __annotationVariants_default) as typeof __annotationVariants_default;

  const { magicData: __data, quarterLabels, barDomain, currentMagicNumber } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ quarter: string; netNewARR: number; smSpend: number; magicNumber: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const { margin, axis, grid, arrBar, smBar, magicLine, magicDot, goodLine, excellentLine, refLabel, annotation, leftAxis, rightAxis, legend } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand({
    domain: quarterLabels,
    range: [0, innerWidth],
    padding: 0.25,
  });

  const yScaleBar = scaleLinear({
    domain: barDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const yScaleMagic = scaleLinear({
    domain: magicDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const barWidth = xScale.bandwidth();
  const halfBar = barWidth / 2;

  const goodY = yScaleMagic(0.75);
  const excellentY = yScaleMagic(1.0);

  // Legend items
  const legendItems = [
    { label: 'Net New ARR', color: arrBar.fill, type: 'bar' as const },
    { label: 'S&M Spend', color: smBar.fill, type: 'bar' as const },
    { label: 'Magic Number', color: magicLine.stroke, type: 'line' as const },
  ];

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width}
        height={height}
        margin={margin}
        xScale={xScale}
        yScale={yScaleBar}
        axis={axis}
        grid={grid}
        useSmartAxis
        tickFormatY={((v: unknown) => `$${Number(v).toFixed(0)}M`) as (v: unknown) => string}
        showRightAxis
        yScaleRight={yScaleMagic}
        tickFormatYRight={((v: unknown) => `${Number(v).toFixed(1)}x`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
          {/* Legend */}
          <Group left={innerWidth} top={-10}>
            {(() => {
              const totalWidth = legendItems.reduce(
                (acc, item, idx) =>
                  acc + item.label.length * 6 + legend.dotSize + (idx < legendItems.length - 1 ? legend.gap : 0),
                0,
              );
              return legendItems.map((item, i) => {
                const offsetX = legendItems
                  .slice(0, i)
                  .reduce((acc, it) => acc + it.label.length * 6 + legend.gap + legend.dotSize, 0);
                return (
                  <g key={item.label} transform={`translate(${-totalWidth + offsetX}, 0)`}>
                    {item.type === 'bar' ? (
                      <rect x={0} y={-legend.dotSize / 2} width={legend.dotSize} height={legend.dotSize} fill={item.color} opacity={item.color === smBar.fill ? smBar.opacity : arrBar.opacity} />
                    ) : (
                      <circle cx={legend.dotSize / 2} cy={0} r={legend.dotSize / 2} fill={item.color} />
                    )}
                    <text x={legend.dotSize + 3} y={0} dy="0.35em" fontSize={legend.fontSize} fontFamily={legend.fontFamily} fill={legend.textColor}>
                      {item.label}
                    </text>
                  </g>
                );
              });
            })()}
          </Group>

          {/* Reference lines */}
          <line x1={0} y1={goodY} x2={innerWidth} y2={goodY} stroke={goodLine.stroke} strokeWidth={goodLine.strokeWidth} strokeDasharray={goodLine.strokeDasharray} />
          <text x={innerWidth + 4} y={goodY} dy="0.35em" fill={goodLine.stroke} fontSize={refLabel.fontSize} fontFamily={refLabel.fontFamily} fontWeight={refLabel.fontWeight}>
            0.75
          </text>

          <line x1={0} y1={excellentY} x2={innerWidth} y2={excellentY} stroke={excellentLine.stroke} strokeWidth={excellentLine.strokeWidth} strokeDasharray={excellentLine.strokeDasharray} />
          <text x={innerWidth + 4} y={excellentY} dy="0.35em" fill={excellentLine.stroke} fontSize={refLabel.fontSize} fontFamily={refLabel.fontFamily} fontWeight={refLabel.fontWeight}>
            1.00
          </text>

          {/* S&M Spend bars (behind) */}
          {__data.map((d, i) => {
            const x = xScale(d.quarter) ?? 0;
            const barH = innerHeight - (yScaleBar(d.smSpend) ?? 0);
            const y = innerHeight - barH;
            return (
              <AnimatedElement
                key={`sm-${uid}-${i}`}
                animate={animate}
                element="rect"
                x={x}
                y={y}
                width={barWidth}
                height={barH}
                rx={smBar.borderRadius}
                fill={smBar.fill}
                opacity={smBar.opacity}
                variants={barVariants}
                custom={i}
                style={{ transformOrigin: `${x + halfBar}px ${innerHeight}px`, cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                  handleMouseMove(e, i, { quarter: d.quarter, netNewARR: d.netNewARR, smSpend: d.smSpend, magicNumber: d.magicNumber })
                }
                onMouseLeave={handleMouseLeave}
              />
            );
          })}

          {/* Net New ARR bars (front, narrower) */}
          {__data.map((d, i) => {
            const x = (xScale(d.quarter) ?? 0) + barWidth * 0.15;
            const narrowWidth = barWidth * 0.7;
            const barH = innerHeight - (yScaleBar(d.netNewARR) ?? 0);
            const y = innerHeight - barH;
            return (
              <AnimatedElement
                key={`arr-${uid}-${i}`}
                animate={animate}
                element="rect"
                x={x}
                y={y}
                width={narrowWidth}
                height={barH}
                rx={arrBar.borderRadius}
                fill={arrBar.fill}
                opacity={arrBar.opacity}
                variants={barVariants}
                custom={i}
                style={{ transformOrigin: `${x + narrowWidth / 2}px ${innerHeight}px`, cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                  handleMouseMove(e, i, { quarter: d.quarter, netNewARR: d.netNewARR, smSpend: d.smSpend, magicNumber: d.magicNumber })
                }
                onMouseLeave={handleMouseLeave}
              />
            );
          })}

          {/* Magic number line */}
          {animate ? (
            <LinePath
              data={__data}
              x={(d) => (xScale(d.quarter) ?? 0) + halfBar}
              y={(d) => yScaleMagic(d.magicNumber) ?? 0}
              curve={curveMonotoneX}
            >
              {({ path }) => {
                const d = path(__data) || '';
                return (
                  <AnimatedElement
                    animate={animate}
                    element="path"
                    d={d}
                    fill="none"
                    stroke={magicLine.stroke}
                    strokeWidth={magicLine.strokeWidth}
                    variants={lineVariants}
                    transition={lineTransition}
                  />
                );
              }}
            </LinePath>
          ) : (
            <LinePath
              data={__data}
              x={(d) => (xScale(d.quarter) ?? 0) + halfBar}
              y={(d) => yScaleMagic(d.magicNumber) ?? 0}
              curve={curveMonotoneX}
              stroke={magicLine.stroke}
              strokeWidth={magicLine.strokeWidth}
              fill="none"
            />
          )}

          {/* Dots on magic number line */}
          {__data.map((d, i) => {
            const cx = (xScale(d.quarter) ?? 0) + halfBar;
            const cy = yScaleMagic(d.magicNumber) ?? 0;
            return (
              <AnimatedElement
                key={`mdot-${uid}-${i}`}
                animate={animate}
                element="circle"
                cx={cx}
                cy={cy}
                r={magicDot.radius}
                fill={magicDot.fill}
                stroke={magicDot.stroke}
                strokeWidth={magicDot.strokeWidth}
                variants={dotVariants}
                custom={i}
                style={{ transformOrigin: `${cx}px ${cy}px` }}
              />
            );
          })}

          {/* Current magic number annotation */}
          {(() => {
            const lastIdx = __data.length - 1;
            const cx = (xScale(__data[lastIdx].quarter) ?? 0) + halfBar;
            const cy = yScaleMagic(__data[lastIdx].magicNumber) ?? 0;
            return (
              <AnimatedElement
                animate={animate}
                element="text"
                x={cx}
                y={cy - 14}
                textAnchor="middle"
                fill={annotation.fill}
                fontSize={annotation.fontSize}
                fontFamily={annotation.fontFamily}
                fontWeight={annotation.fontWeight}
                variants={annotationVariants}
              >
                {currentMagicNumber.toFixed(2)}x
              </AnimatedElement>
            );
          })()}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                if (typeof v === 'string') {
                  const bandX = xScale(v);
                  return bandX != null ? bandX + halfBar : null;
                }
                return null;
              },
              resolveY: (v) => yScaleBar(v) ?? null,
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.quarter}</div>
            <div>Net New ARR: ${data.netNewARR.toFixed(1)}M</div>
            <div>S&M Spend: ${data.smSpend.toFixed(1)}M</div>
            <div>Magic Number: {data.magicNumber.toFixed(2)}x</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
