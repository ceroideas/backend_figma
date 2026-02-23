import React from 'react';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { seatPositions, resolveData } from './ParliamentChart.data';
import type { PartyDatum } from './ParliamentChart.data';
import { createParliamentStyles } from './ParliamentChart.styles';
import { createParliamentChartMotion, seatVariants as __seatVariants_default, legendVariants as __legendVariants_default } from './ParliamentChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function ParliamentChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createParliamentStyles,
    createMotion: createParliamentChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const seatVariants = (motionResult?.seatVariants ?? __seatVariants_default) as typeof __seatVariants_default;
  const legendVariants = (motionResult?.legendVariants ?? __legendVariants_default) as typeof __legendVariants_default;

  const { margin, seatRadius, seatOpacity, partyColors, totalLabel, totalSub } = mergedStyles;

  const { partyData: __data, totalSeats } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const seriesKeys = React.useMemo(() => __data.map((p) => p.party), [__data]);
  const { isVisible, toggleSeries, visibleKeys } = useSeriesToggle(seriesKeys);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'bottom' });

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ party: string; seats: number; pct: string }, string>();

  // Build a party-name-to-theme-color lookup so seats use the active theme
  const partyColorMap = React.useMemo(() => {
    const map: Record<string, string> = {};
    __data.forEach((p, i) => {
      map[p.party] = partyColors[i % partyColors.length];
    });
    return map;
  }, [__data, partyColors]);

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Scale normalised seat coordinates to pixel space.
  // Seats are in [0,1] x [0,1] with semicircle centered at (0.5, 1.0).
  const scaleX = (nx: number) => nx * innerWidth;
  const scaleY = (ny: number) => ny * innerHeight;

  // Dynamic seat radius: fit to available space
  const dynamicRadius = Math.max(2, Math.min(seatRadius, innerWidth / 30));

  // Compute visible seats (filtered by series toggle)
  const visibleSet = new Set(visibleKeys);

  const legendItems = __data.map((p, i) => ({
    key: p.party,
    label: `${p.party} (${p.seats})`,
    color: partyColors[i % partyColors.length],
  }));

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
        <svg width={chartWidth} height={chartHeight} style={{ overflow: 'visible' }}>
          <Group top={margin.top} left={margin.left}>
            {/* Seats */}
            {seatPositions.map((seat) => {
              if (!visibleSet.has(seat.party)) return null;
              const cx = scaleX(seat.x);
              const cy = scaleY(seat.y);
              const seatFill = partyColorMap[seat.party] ?? seat.color;
              const isHovered = hoveredKey === seat.party;
              const party = __data.find((p) => p.party === seat.party);

              return (
                <AnimatedElement
                  key={`seat-${uid}-${seat.index}`}
                  animate={animate}
                  element="circle"
                  cx={cx}
                  cy={cy}
                  r={dynamicRadius}
                  fill={seatFill}
                  opacity={isHovered ? 1 : seatOpacity}
                  variants={seatVariants}
                  custom={seat.index}
                  style={{ transformOrigin: `${cx}px ${cy}px`, cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, seat.party, {
                      party: seat.party,
                      seats: party?.seats ?? 0,
                      pct: `${Math.round(((party?.seats ?? 0) / totalSeats) * 1000) / 10}%`,
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                />
              );
            })}

            {/* Center total label */}
            <AnimatedElement
              animate={animate}
              element="g"
              variants={legendVariants}
            >
              <text
                x={innerWidth / 2}
                y={innerHeight - 8}
                textAnchor="middle"
                fill={totalLabel.fill}
                fontSize={totalLabel.fontSize}
                fontFamily={totalLabel.fontFamily}
                fontWeight={totalLabel.fontWeight}
              >
                {totalSeats}
              </text>
              <text
                x={innerWidth / 2}
                y={innerHeight + 8}
                textAnchor="middle"
                fill={totalSub.fill}
                fontSize={totalSub.fontSize}
                fontFamily={totalSub.fontFamily}
                fontWeight={totalSub.fontWeight}
              >
                seats
              </text>
            </AnimatedElement>

            {/* Annotations */}
            {annotations && annotations.length > 0 && (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'pixel',
                innerWidth,
                innerHeight,
                resolveX: (v) => typeof v === 'number' ? scaleX(v) : null,
                resolveY: (v) => typeof v === 'number' ? scaleY(v) : null,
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
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.party}</div>
              <div>Seats: {data.seats} ({data.pct})</div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={legendItems}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="circle"
        position="bottom"
      />
    </div>
  );
}
