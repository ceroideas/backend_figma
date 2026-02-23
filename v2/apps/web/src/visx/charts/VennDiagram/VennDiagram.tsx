import React from 'react';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData, getCirclePositions, getRegionLabelPositions } from './VennDiagram.data';
import type { VennRegion } from './VennDiagram.data';
import { createVennStyles } from './VennDiagram.styles';
import { createVennDiagramMotion, circleVariants as __circleVariants_default, labelVariants as __labelVariants_default } from './VennDiagram.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function VennDiagram({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createVennStyles,
    createMotion: createVennDiagramMotion,
    styleOverrides,
    motionOverrides,
  });

  const circleVariants = (motionResult?.circleVariants ?? __circleVariants_default) as typeof __circleVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const { vennData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ label: string; count: number }>();

  const {
    margin,
    circleColors,
    circleFillOpacity,
    circleStrokeWidth,
    circleStrokeOpacity,
    setLabel,
    countLabel,
  } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const size = Math.min(innerWidth, innerHeight);
  const circleRadius = size * 0.3;
  const normalizedRadius = 0.3; // radius in 0-1 space

  const circlePositions = getCirclePositions(normalizedRadius);
  const regionLabels = getRegionLabelPositions(normalizedRadius);

  // Map 0-1 coords to pixel coords
  const toPixelX = (v: number) => v * size;
  const toPixelY = (v: number) => v * size;

  // Map region counts by id for quick lookup
  const countMap = new Map(__data.map((d) => [d.id, d.count]));
  const labelMap = new Map(__data.map((d) => [d.id, d.label]));

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group
          left={margin.left + (innerWidth - size) / 2}
          top={margin.top + (innerHeight - size) / 2}
        >
          {/* Circles with mix-blend-mode for overlap visualization */}
          {circlePositions.map((pos, i) => {
            const cx = toPixelX(pos.cx);
            const cy = toPixelY(pos.cy);
            const color = circleColors[i];

            return (
              <AnimatedElement
                key={`circle-${uid}-${pos.set}`}
                animate={animate}
                element="circle"
                cx={cx}
                cy={cy}
                r={circleRadius}
                fill={color}
                fillOpacity={circleFillOpacity}
                stroke={color}
                strokeWidth={circleStrokeWidth}
                strokeOpacity={circleStrokeOpacity}
                style={{ mixBlendMode: 'multiply' }}
                variants={circleVariants}
                custom={i}
              />
            );
          })}

          {/* Set name labels above each circle */}
          {circlePositions.map((pos, i) => {
            const cx = toPixelX(pos.cx);
            const cy = toPixelY(pos.cy) - circleRadius - 10;

            return (
              <AnimatedElement
                key={`setlabel-${uid}-${pos.set}`}
                animate={animate}
                element="text"
                x={cx}
                y={cy}
                textAnchor="middle"
                fill={setLabel.fill}
                fontSize={setLabel.fontSize}
                fontFamily={setLabel.fontFamily}
                fontWeight={setLabel.fontWeight}
                variants={labelVariants}
                custom={i}
              >
                {pos.set}
              </AnimatedElement>
            );
          })}

          {/* Region count labels */}
          {regionLabels.map((pos, i) => {
            const x = toPixelX(pos.x);
            const y = toPixelY(pos.y);
            const count = countMap.get(pos.id) ?? 0;
            const label = labelMap.get(pos.id) ?? pos.id;

            return (
              <AnimatedElement
                key={`count-${uid}-${pos.id}`}
                animate={animate}
                element="text"
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={countLabel.fill}
                fontSize={countLabel.fontSize}
                fontFamily={countLabel.fontFamily}
                fontWeight={countLabel.fontWeight}
                variants={labelVariants}
                custom={i + 3}
                onMouseMove={(e: React.MouseEvent<SVGTextElement>) =>
                  handleMouseMove(e, i, { label, count })
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: 'pointer' }}
              >
                {count}
              </AnimatedElement>
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'polar',
              innerWidth: size,
              innerHeight: size,
              resolveX: (v) => {
                if (typeof v === 'number') return v * size;
                return null;
              },
              resolveY: (v) => {
                if (typeof v === 'number') return v * size;
                return null;
              },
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
            <div>Count: {data.count}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
