import React from 'react';
import { Group } from '@visx/group';
import type { ScaleBand } from 'd3-scale';
import { SmartAxisBottom } from '../axes/SmartAxisBottom';
import { SmartAxisLeft } from '../axes/SmartAxisLeft';

export interface MatrixFrameProps {
  width: number;
  height: number;
  margin: { top: number; right: number; bottom: number; left: number };

  /** Band scale for rows (Y-axis) */
  rowScale: ScaleBand<string>;
  /** Band scale for columns (X-axis) */
  colScale: ScaleBand<string>;

  /** Show row labels on the left (default true) */
  showRowLabels?: boolean;
  /** Show column labels (default true) */
  showColLabels?: boolean;

  /** Column label position (default 'bottom') */
  colLabelPosition?: 'top' | 'bottom';
  /** Column label rotation in degrees (default 0; common: -45) */
  colLabelRotation?: number;

  /** Label styling — defaults to theme axis tokens */
  labelStyle?: {
    fill?: string;
    fontSize?: number;
    fontFamily?: string;
    fontWeight?: number;
  };

  /** Per-column label customization (e.g. bold ATM strike) */
  colLabelProps?: (label: string, index: number) => Record<string, unknown>;
  /** Per-row label customization */
  rowLabelProps?: (label: string, index: number) => Record<string, unknown>;

  /** Axis title for columns (e.g. "WACC", "Predicted") */
  colTitle?: string;
  /** Axis title for rows (e.g. "Terminal Growth", "Actual") */
  rowTitle?: string;
  /** Title styling */
  titleStyle?: {
    fill?: string;
    fontSize?: number;
    fontFamily?: string;
    fontWeight?: number;
  };
  /** Y offset for the row title from the left edge of the grid (default -margin.left + 14) */
  rowTitleOffset?: number;
  /** Y offset for the column title — distance below/above the grid for bottom/top titles */
  colTitleOffset?: number;

  /** Use SmartAxisBottom/Left instead of manual text labels */
  useSmartAxis?: boolean;
  /** SmartAxis label tooltip callback */
  onLabelTooltip?: (state: { text: string; x: number; y: number } | null) => void;
  /** Extra props forwarded to SmartAxisLeft/Bottom (e.g. tickLabelProps, hideAxisLine) */
  smartAxisLeftProps?: Record<string, unknown>;
  smartAxisBottomProps?: Record<string, unknown>;

  /** Ref forwarded to the <svg> element */
  svgRef?: React.Ref<SVGSVGElement>;

  children: React.ReactNode;
}

export function MatrixFrame({
  width,
  height,
  margin,
  rowScale,
  colScale,
  showRowLabels = true,
  showColLabels = true,
  colLabelPosition = 'bottom',
  colLabelRotation = 0,
  labelStyle,
  colLabelProps,
  rowLabelProps,
  colTitle,
  rowTitle,
  titleStyle,
  rowTitleOffset,
  colTitleOffset,
  useSmartAxis = false,
  onLabelTooltip,
  smartAxisLeftProps,
  smartAxisBottomProps,
  svgRef,
  children,
}: MatrixFrameProps) {
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;
  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const lFill = labelStyle?.fill ?? '#888888';
  const lSize = labelStyle?.fontSize ?? 11;
  const lFamily = labelStyle?.fontFamily ?? "'Inter', system-ui, sans-serif";
  const lWeight = labelStyle?.fontWeight ?? 400;

  const tFill = titleStyle?.fill ?? '#4a4a4a';
  const tSize = titleStyle?.fontSize ?? 12;
  const tFamily = titleStyle?.fontFamily ?? lFamily;
  const tWeight = titleStyle?.fontWeight ?? 600;

  const effectiveRowTitleOffset = rowTitleOffset ?? -margin.left + 14;
  const effectiveColTitleOffset = colTitleOffset ?? (colLabelPosition === 'top' ? -40 : 38);

  return (
    <svg ref={svgRef} width={width} height={height} style={{ overflow: 'visible' }}>
      <Group left={margin.left} top={margin.top}>
        {/* Row labels (manual text) */}
        {showRowLabels && !useSmartAxis && rowScale.domain().map((label, i) => (
          <text
            key={`mf-row-${label}`}
            x={-10}
            y={(rowScale(label) ?? 0) + rowScale.bandwidth() / 2}
            textAnchor="end"
            dominantBaseline="middle"
            fill={lFill}
            fontSize={lSize}
            fontFamily={lFamily}
            fontWeight={lWeight}
            {...(rowLabelProps?.(label, i))}
          />
        ))}

        {/* Column labels (manual text) */}
        {showColLabels && !useSmartAxis && colScale.domain().map((label, i) => {
          const cx = (colScale(label) ?? 0) + colScale.bandwidth() / 2;
          const cy = colLabelPosition === 'top' ? -12 : innerHeight + 16;
          const rotated = colLabelRotation !== 0;
          return (
            <text
              key={`mf-col-${label}`}
              x={cx}
              y={cy}
              textAnchor={rotated ? 'start' : 'middle'}
              dominantBaseline={rotated ? 'middle' : undefined}
              transform={rotated ? `rotate(${colLabelRotation}, ${cx}, ${cy})` : undefined}
              fill={lFill}
              fontSize={lSize}
              fontFamily={lFamily}
              fontWeight={lWeight}
              {...(colLabelProps?.(label, i))}
            />
          );
        })}

        {/* Row axis title */}
        {rowTitle && (
          <text
            x={-innerHeight / 2}
            y={effectiveRowTitleOffset}
            textAnchor="middle"
            fill={tFill}
            fontSize={tSize}
            fontFamily={tFamily}
            fontWeight={tWeight}
            transform="rotate(-90)"
          >
            {rowTitle}
          </text>
        )}

        {/* Column axis title */}
        {colTitle && (
          <text
            x={colLabelPosition === 'top' ? innerWidth / 2 : innerWidth / 2}
            y={colLabelPosition === 'top' ? effectiveColTitleOffset : innerHeight + effectiveColTitleOffset}
            textAnchor="middle"
            fill={tFill}
            fontSize={tSize}
            fontFamily={tFamily}
            fontWeight={tWeight}
          >
            {colTitle}
          </text>
        )}

        {/* SmartAxis mode */}
        {useSmartAxis && showColLabels && (
          <SmartAxisBottom
            top={colLabelPosition === 'top' ? 0 : innerHeight}
            scale={colScale}
            innerWidth={innerWidth}
            innerHeight={innerHeight}
            hideAxisLine
            hideTicks
            onLabelTooltip={onLabelTooltip}
            {...smartAxisBottomProps}
          />
        )}
        {useSmartAxis && showRowLabels && (
          <SmartAxisLeft
            scale={rowScale}
            marginLeft={margin.left}
            hideAxisLine
            hideTicks
            onLabelTooltip={onLabelTooltip}
            {...smartAxisLeftProps}
          />
        )}

        {children}
      </Group>
    </svg>
  );
}
