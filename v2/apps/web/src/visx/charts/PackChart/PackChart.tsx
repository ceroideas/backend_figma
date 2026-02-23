import React, { useMemo } from 'react';
import { hierarchy } from '@visx/hierarchy';
import { Pack as VisxPack } from '@visx/hierarchy';
import { Group } from '@visx/group';
import { Text } from '@visx/text';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData } from './PackChart.data';
import { createPackStyles } from './PackChart.styles';
import { createPackChartMotion, circleVariants as __circleVariants_default } from './PackChart.motion';
import type { PackNode } from './PackChart.data';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface PackTooltipData {
  name: string;
  value: number;
  category: string;
}

export function PackChart({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createPackStyles,
    createMotion: createPackChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const circleVariants = (motionResult?.circleVariants ?? __circleVariants_default) as typeof __circleVariants_default;
  const { packData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const {
    categoryColors,
    leafOpacity,
    leafOpacityHover,
    groupStroke,
    groupStrokeWidth,
    groupStrokeDasharray,
    groupFill,
    textColorLight,
    textColorDark,
    fontSize,
    fontFamily,
    fontWeight,
    minCircleRadiusForLabel,
  } = mergedStyles;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<PackTooltipData>();

  const root = useMemo(
    () =>
      hierarchy<PackNode>(__data)
        .sum((d) => d.value ?? 0)
        .sort((a, b) => (b.value ?? 0) - (a.value ?? 0)),
    [__data],
  );

  // Non-cartesian: no margins, so innerWidth/innerHeight equal width/height
  const innerWidth = width;
  const innerHeight = height;
  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Helper to check if circle is large enough for label
  const shouldShowLabel = (radius: number) => radius >= minCircleRadiusForLabel;

  // Helper to determine text color based on fill brightness
  const getTextColor = (fillColor: string) => {
    // Simple heuristic: use light text for darker backgrounds
    const darkColors = [
      mergedStyles.categoryColors.Frontend,
      mergedStyles.categoryColors.Backend,
      mergedStyles.categoryColors.Data,
      mergedStyles.categoryColors.Mobile,
    ];
    return darkColors.includes(fillColor) ? textColorLight : textColorDark;
  };

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <VisxPack root={root} size={[width, height]} padding={2}>
          {(pack) => {
            const descendants = pack.descendants();
            let leafIndex = 0;

            return descendants.map((node) => {
              const isLeaf = !node.children;
              const radius = node.r;
              const cx = node.x;
              const cy = node.y;

              // Get category for coloring
              const category = isLeaf
                ? node.parent?.data.name ?? ''
                : node.data.name;
              const fill = categoryColors[category] ?? tokens.colors.series.violet;

              if (!isLeaf) {
                // Non-leaf nodes (groups) - render as faint dashed outlines
                return (
                  <circle
                    key={`group-${uid}-${node.data.name}`}
                    cx={cx}
                    cy={cy}
                    r={radius}
                    fill={groupFill}
                    stroke={groupStroke}
                    strokeWidth={groupStrokeWidth}
                    strokeDasharray={groupStrokeDasharray}
                  />
                );
              }

              // Leaf nodes (technologies) - render with animation
              const currentIndex = leafIndex++;
              const isHovered = hoveredIndex === currentIndex;
              const showLabel = shouldShowLabel(radius);

              return (
                <Group key={`leaf-${uid}-${node.data.name}`}>
                  <AnimatedElement
                    animate={animate}
                    element="circle"
                    cx={cx}
                    cy={cy}
                    r={radius}
                    fill={fill}
                    fillOpacity={isHovered ? leafOpacityHover : leafOpacity}
                    stroke={isHovered ? fill : 'none'}
                    strokeWidth={isHovered ? 2 : 0}
                    variants={circleVariants}
                    custom={currentIndex}
                    style={{
                      transformOrigin: `${cx}px ${cy}px`,
                      cursor: 'pointer',
                    }}
                    onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                      handleMouseMove(
                        e,
                        currentIndex,
                        {
                          name: node.data.name,
                          value: node.value ?? 0,
                          category,
                        },
                      )
                    }
                    onMouseLeave={handleMouseLeave}
                  />
                  {showLabel && (
                    <Text
                      x={cx}
                      y={cy}
                      textAnchor="middle"
                      verticalAnchor="middle"
                      fill={getTextColor(fill)}
                      fontSize={fontSize}
                      fontFamily={fontFamily}
                      fontWeight={fontWeight}
                      pointerEvents="none"
                      width={radius * 2 - 8}
                    >
                      {node.data.name}
                    </Text>
                  )}
                </Group>
              );
            });
          }}
        </VisxPack>
        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'pixel',
            innerWidth: width,
            innerHeight: height,
            resolveX: (v) => (typeof v === 'number' ? v * width : null),
            resolveY: (v) => v * height,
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
      </svg>

      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.name}</div>
            <div>Category: {data.category}</div>
            <div>Adoption: {data.value}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
