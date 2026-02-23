import React from 'react';
import { Group } from '@visx/group';
import { GridRows, GridColumns } from '@visx/grid';
import { AxisBottom, AxisLeft } from '@visx/axis';
import type { AxisScale } from '@visx/axis';
import { SmartAxisBottom } from '../axes/SmartAxisBottom';
import { SmartAxisLeft } from '../axes/SmartAxisLeft';
import { SmartAxisRight } from '../axes/SmartAxisRight';

/**
 * Props for `CartesianFrame` — the SVG scaffold for all Cartesian (X/Y) charts.
 * Renders `<svg>` + `<Group>` + `<GridRows>` + baseline + axes, eliminating ~80 lines of boilerplate.
 */
export interface CartesianFrameProps {
  width: number;
  height: number;
  margin: { top: number; right: number; bottom: number; left: number };
  xScale: AxisScale;
  yScale: AxisScale;
  axis: {
    stroke: string;
    tickStroke: string;
    tickLength: number;
    tickLabelColor: string;
    tickLabelFontSize: number;
    tickLabelFontFamily: string;
    baselineStroke: string;
    baselineWidth: number;
  };
  grid: {
    stroke: string;
    strokeOpacity: number;
    strokeDasharray: string;
  };
  numTicksX?: number;
  numTicksY?: number;
  tickFormatX?: (v: unknown) => string;
  tickFormatY?: (v: unknown) => string;
  showGridColumns?: boolean;
  children: React.ReactNode;
  /** When true, renders SmartAxisBottom/SmartAxisLeft instead of vanilla visx axes */
  useSmartAxis?: boolean;
  /** Ref forwarded to the <svg> element */
  svgRef?: React.Ref<SVGSVGElement>;
  /** Override right margin (used with right axis) */
  marginRight?: number;
  /** When true, renders a right Y-axis */
  showRightAxis?: boolean;
  /** Scale for the right Y-axis */
  yScaleRight?: AxisScale;
  /** Grid row stroke width */
  gridStrokeWidth?: number;
  /** Tick format for the right Y-axis */
  tickFormatYRight?: (v: unknown) => string;
  /** Title displayed below the X-axis */
  xAxisTitle?: string;
  /** Title displayed beside the Y-axis */
  yAxisTitle?: string;
  /** Tooltip callback forwarded to SmartAxisBottom label truncation */
  onLabelTooltip?: (state: { text: string; x: number; y: number } | null) => void;
  /** Hide the axis line on both axes (default true) */
  hideAxisLine?: boolean;
  /** Hide tick marks on both axes (default true) */
  hideTicks?: boolean;
  /** Show baseline at y=innerHeight (default true) */
  baseline?: boolean;
  /** Explicit tick values for the Y-axis (e.g. log-scale ticks) */
  tickValuesY?: number[];
  /** Explicit tick values for the X-axis */
  tickValuesX?: number[];
  /** Rotation angle for X-axis tick labels (degrees, e.g. -35). Only works with useSmartAxis=false. */
  tickLabelAngle?: number;
}

export function CartesianFrame({
  width,
  height,
  margin,
  xScale,
  yScale,
  axis,
  grid,
  numTicksX,
  numTicksY = 5,
  tickFormatX,
  tickFormatY,
  showGridColumns = false,
  children,
  useSmartAxis = false,
  svgRef,
  marginRight,
  showRightAxis = false,
  yScaleRight,
  gridStrokeWidth,
  tickFormatYRight,
  xAxisTitle,
  yAxisTitle,
  onLabelTooltip,
  hideAxisLine = true,
  hideTicks = true,
  baseline = true,
  tickValuesY,
  tickValuesX,
  tickLabelAngle,
}: CartesianFrameProps) {
  const effectiveMarginRight = marginRight ?? margin.right;
  const innerWidth = width - margin.left - effectiveMarginRight;
  const innerHeight = height - margin.top - margin.bottom;
  if (!innerWidth || !innerHeight || innerWidth <= 0 || innerHeight <= 0) return null;

  const renderAxes = () => {
    if (useSmartAxis) {
      return (
        <>
          <SmartAxisBottom
            top={innerHeight}
            scale={xScale}
            innerWidth={innerWidth}
            innerHeight={innerHeight}
            numTicks={numTicksX}
            tickValues={tickValuesX}
            tickFormat={tickFormatX}
            title={xAxisTitle}
            onLabelTooltip={onLabelTooltip}
            hideAxisLine={hideAxisLine}
            hideTicks={hideTicks}
          />
          <SmartAxisLeft
            marginLeft={margin.left}
            scale={yScale}
            innerWidth={innerWidth}
            innerHeight={innerHeight}
            numTicks={numTicksY}
            tickValues={tickValuesY}
            tickFormat={tickFormatY}
            title={yAxisTitle}
            hideAxisLine={hideAxisLine}
            hideTicks={hideTicks}
          />
          {showRightAxis && yScaleRight && (
            <SmartAxisRight
              marginRight={effectiveMarginRight}
              left={innerWidth}
              scale={yScaleRight}
              innerHeight={innerHeight}
              numTicks={numTicksY}
              tickFormat={tickFormatYRight}
              hideAxisLine={hideAxisLine}
              hideTicks={hideTicks}
            />
          )}
        </>
      );
    }

    return (
      <>
        <AxisBottom
          top={innerHeight}
          scale={xScale}
          numTicks={numTicksX}
          tickValues={tickValuesX}
          stroke="transparent"
          tickStroke="transparent"
          tickLength={0}
          hideAxisLine={hideAxisLine}
          hideTicks={hideTicks}
          tickFormat={tickFormatX}
          tickLabelProps={{
            fill: axis.tickLabelColor,
            fontSize: axis.tickLabelFontSize,
            fontFamily: axis.tickLabelFontFamily,
            textAnchor: tickLabelAngle ? ('end' as const) : ('middle' as const),
            dy: tickLabelAngle ? '0.25em' : '0.75em',
            ...(tickLabelAngle ? { angle: tickLabelAngle } : {}),
          }}
        />
        <AxisLeft
          scale={yScale}
          numTicks={numTicksY}
          tickValues={tickValuesY}
          stroke="transparent"
          tickStroke="transparent"
          tickLength={0}
          hideAxisLine={hideAxisLine}
          hideTicks={hideTicks}
          tickFormat={tickFormatY}
          tickLabelProps={{
            fill: axis.tickLabelColor,
            fontSize: axis.tickLabelFontSize,
            fontFamily: axis.tickLabelFontFamily,
            textAnchor: 'end' as const,
            dx: '-0.5em',
            dy: '0.25em',
          }}
        />
      </>
    );
  };

  return (
    <svg ref={svgRef} width={width} height={height} style={{ overflow: 'visible' }}>
      <Group left={margin.left} top={margin.top}>
        <GridRows
          scale={yScale}
          width={innerWidth}
          stroke={grid.stroke}
          strokeOpacity={grid.strokeOpacity}
          strokeDasharray={grid.strokeDasharray}
          strokeWidth={gridStrokeWidth}
          numTicks={numTicksY}
          tickValues={tickValuesY}
        />
        {showGridColumns && (
          <GridColumns
            scale={xScale}
            height={innerHeight}
            stroke={grid.stroke}
            strokeOpacity={grid.strokeOpacity}
            strokeDasharray={grid.strokeDasharray}
            strokeWidth={gridStrokeWidth}
            numTicks={numTicksX}
          />
        )}
        {baseline && (
          <line
            x1={0}
            y1={innerHeight}
            x2={innerWidth}
            y2={innerHeight}
            stroke={axis.baselineStroke}
            strokeWidth={axis.baselineWidth}
          />
        )}
        {children}
        {renderAxes()}
      </Group>
    </svg>
  );
}
