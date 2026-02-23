/**
 * PieRenderer — handles 8 pie/doughnut chart types.
 * Variations: pie/doughnut, exploded, pieOfPie, barOfPie.
 */
import React, { useMemo, useRef } from 'react';
import { Pie } from '@visx/shape';
import { Group } from '@visx/group';
import { scaleOrdinal } from '@visx/scale';
import type { RendererProps, PieConfig } from '../types';
import { mapToPie } from '../data/mapData';
import { useChartSetup } from '../../hooks/useChartSetup';
import { useChartTooltip } from '../../hooks/useChartTooltip';
import { useChartLegend } from '../../hooks/useChartLegend';
import { AnimatedElement } from '../../motion/AnimatedElement';
import { ChartTooltip } from '../../components/overlays/ChartTooltip';
import { InteractiveLegend } from '../../components/legend/InteractiveLegend';
import { DataLabel } from '../../components/overlays/DataLabel';
import { LeaderLine } from '../../components/overlays/LeaderLine';
import { ChartTitle } from '../../components/overlays/ChartTitle';
import type { ThemeTokens, ChartThemeConfig } from '../../theme/themeTypes';
import { formatCompact } from '../../utils/formatters';

const createStyles = (tokens: ThemeTokens, _ct: ChartThemeConfig) => ({
  label: { fill: tokens.colors.textSecondary, fontSize: 11, fontFamily: tokens.fonts.ui },
});

export default function PieRenderer(props: RendererProps) {
  const cfg = props.config as PieConfig;
  const {
    data, width, height, animate, margin, showLegend, legendPosition,
    showDataLabels, palette, columnMapping, valueFormat, onReady, title, subtitle,
  } = props;

  const svgRef = useRef<SVGSVGElement>(null);
  const { mergedStyles, tooltipStyle } = useChartSetup({ createStyles, styleOverrides: props.styleOverrides });

  const slices = useMemo(() => mapToPie(data, columnMapping), [data, columnMapping]);

  const layout = useChartLegend({ width, height, position: legendPosition, overlay: !showLegend });
  const chartW = showLegend ? layout.chartWidth : width;
  const chartH = showLegend ? layout.chartHeight : height;

  const radius = Math.min(chartW - margin.left - margin.right, chartH - margin.top - margin.bottom) / 2;
  const innerRadius = radius * cfg.innerRadiusRatio;
  const centerX = chartW / 2;
  const centerY = chartH / 2;

  const colorScale = useMemo(
    () => scaleOrdinal({ domain: slices.map(s => s.label), range: palette }),
    [slices, palette],
  );

  const total = useMemo(() => slices.reduce((sum, s) => sum + s.value, 0), [slices]);

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } = useChartTooltip<{
    label: string; value: number; percent: number;
  }, string>();

  React.useEffect(() => {
    if (onReady) onReady({ svgRef, getData: () => data });
  }, [onReady, data]);

  const formatVal = valueFormat === 'percent' ? (v: number) => `${v.toFixed(1)}%`
    : valueFormat === 'compact' ? (v: number) => formatCompact(v)
    : (v: number) => v.toLocaleString();

  const explodeOffset = cfg.exploded ? 8 : 0;

  const arcVariants = animate
    ? { hidden: { opacity: 0, scale: 0.8 }, visible: (i: number) => ({ opacity: 1, scale: 1, transition: { delay: i * 0.05, duration: 0.4 } }) }
    : undefined;

  const legendItems = slices.map(s => ({ key: s.label, label: s.label, color: colorScale(s.label) }));

  // For pieOfPie/barOfPie we'll render only standard pie for now (full implementation would split small slices)
  const isPieOfPie = cfg.variant === 'pieOfPie' || cfg.variant === 'barOfPie';

  return (
    <div style={{ display: 'flex', flexDirection: layout.flexDirection, width, height, position: 'relative' }}>
      {showLegend && layout.legendFirst && (
        <InteractiveLegend items={legendItems} isVisible={() => true} onToggle={() => {}} position={legendPosition} />
      )}
      <div style={{ position: 'relative', flex: 1 }}>
        <svg ref={svgRef} width={chartW} height={chartH}>
          <ChartTitle title={title ?? ''} subtitle={subtitle} x={margin.left} y={14} show={!!title} />
          <Group top={centerY} left={centerX}>
            <Pie
              data={slices}
              pieValue={d => d.value}
              outerRadius={radius - 10}
              innerRadius={innerRadius}
              padAngle={0.01}
            >
              {(pie) =>
                pie.arcs.map((arc, i) => {
                  const [cx, cy] = pie.path.centroid(arc);
                  const angle = (arc.startAngle + arc.endAngle) / 2;
                  const expX = explodeOffset ? Math.sin(angle) * explodeOffset : 0;
                  const expY = explodeOffset ? -Math.cos(angle) * explodeOffset : 0;
                  const color = colorScale(arc.data.label);
                  const isHovered = hoveredKey === arc.data.label;

                  return (
                    <g key={arc.data.label} transform={`translate(${expX},${expY})`}>
                      <AnimatedElement
                        animate={animate}
                        element="path"
                        variants={arcVariants}
                        custom={i}
                        d={pie.path(arc) || ''}
                        fill={color}
                        opacity={hoveredKey != null && !isHovered ? 0.4 : 1}
                        stroke="#fff"
                        strokeWidth={1}
                        onMouseMove={(e: React.MouseEvent) =>
                          handleMouseMove(e, arc.data.label as any, {
                            label: arc.data.label,
                            value: arc.data.value,
                            percent: total > 0 ? (arc.data.value / total) * 100 : 0,
                          })
                        }
                        onMouseLeave={handleMouseLeave}
                        style={{ cursor: 'pointer' }}
                      />
                      {showDataLabels && (() => {
                        const labelRadius = radius + 14;
                        const midAngle = (arc.startAngle + arc.endAngle) / 2 - Math.PI / 2;
                        const arcEdgeR = radius - 10;
                        const arcEdgeX = Math.cos(midAngle) * arcEdgeR + expX;
                        const arcEdgeY = Math.sin(midAngle) * arcEdgeR + expY;
                        const midR = labelRadius - 4;
                        const midX = Math.cos(midAngle) * midR + expX;
                        const midY = Math.sin(midAngle) * midR + expY;
                        const labelX = Math.cos(midAngle) * labelRadius + expX;
                        const labelY = Math.sin(midAngle) * labelRadius + expY;
                        const anchorSide = labelX > 0 ? 'start' : 'end';
                        return (
                          <>
                            <LeaderLine x1={arcEdgeX} y1={arcEdgeY} mx={midX} my={midY} x2={labelX} y2={labelY} />
                            <DataLabel x={labelX} y={labelY} value={`${((arc.data.value / total) * 100).toFixed(0)}%`} anchor={anchorSide} fontSize={10} />
                          </>
                        );
                      })()}
                    </g>
                  );
                })
              }
            </Pie>
          </Group>
        </svg>
        <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
          {(d) => (
            <div>
              <strong>{d.label}</strong>
              <div>{formatVal(d.value)} ({d.percent.toFixed(1)}%)</div>
            </div>
          )}
        </ChartTooltip>
      </div>
      {showLegend && !layout.legendFirst && (
        <InteractiveLegend items={legendItems} isVisible={() => true} onToggle={() => {}} position={legendPosition} />
      )}
    </div>
  );
}
