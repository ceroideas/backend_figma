import React from 'react';
import { Group } from '@visx/group';
import { motion } from 'framer-motion';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData } from './SwotMatrix.data';
import { createSwotStyles } from './SwotMatrix.styles';
import { createSwotMatrixMotion, quadrantVariants as __quadrantVariants_default, itemVariants as __itemVariants_default } from './SwotMatrix.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useChartInView } from '@core/motion';

interface QuadrantTooltip {
  label: string;
  count: number;
  color: string;
}

export function SwotMatrix({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createSwotStyles,
    createMotion: createSwotMatrixMotion,
    styleOverrides,
    motionOverrides,
  });
  const inView = useChartInView();

  const quadrantVariants = (motionResult?.quadrantVariants ?? __quadrantVariants_default) as typeof __quadrantVariants_default;
  const itemVariants = (motionResult?.itemVariants ?? __itemVariants_default) as typeof __itemVariants_default;

  const { swotData: __data, quadrants } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, quadrants: quadrantStyles, fillOpacity, header, item, gap, borderRadius } =
    mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<QuadrantTooltip, string>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const cellWidth = (innerWidth - gap) / 2;
  const cellHeight = (innerHeight - gap) / 2;

  if (cellWidth <= 0 || cellHeight <= 0) return null;

  const paddingX = 12;
  const paddingY = 10;
  const headerOffset = header.fontSize + 8;
  const bulletIndent = 8;
  const maxTextWidth = cellWidth - paddingX * 2 - bulletIndent;
  const avgCharWidth = item.fontSize * 0.55;
  const maxCharsPerLine = Math.max(Math.floor(maxTextWidth / avgCharWidth), 12);

  const wrapText = (text: string): string[] => {
    if (text.length <= maxCharsPerLine) return [text];
    const words = text.split(/\s+/);
    const lines: string[] = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (test.length > maxCharsPerLine && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  };

  let globalItemIdx = 0;

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {quadrants.map((q, qIdx) => {
            const qx = q.col * (cellWidth + gap);
            const qy = q.row * (cellHeight + gap);
            const qStyle = quadrantStyles[q.key];
            const items = __data[q.key];

            return (
              <motion.g
                key={`quadrant-${uid}-${q.key}`}
                variants={quadrantVariants}
                initial={animate ? 'hidden' : undefined}
                animate={animate && inView ? 'visible' : undefined}
                custom={qIdx}
              >
                {/* Quadrant background */}
                <rect
                  x={qx}
                  y={qy}
                  width={cellWidth}
                  height={cellHeight}
                  rx={borderRadius}
                  fill={qStyle.fill}
                  fillOpacity={fillOpacity}
                  style={{ cursor: 'pointer' }}
                  onMouseMove={(e) =>
                    handleMouseMove(e, q.key, { label: qStyle.label, count: items.length, color: qStyle.fill })
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Quadrant header */}
                <text
                  x={qx + paddingX}
                  y={qy + paddingY + header.fontSize}
                  fontSize={header.fontSize}
                  fontFamily={header.fontFamily}
                  fontWeight={header.fontWeight}
                  fill={qStyle.fill}
                  style={{ pointerEvents: 'none' }}
                >
                  {qStyle.label}
                </text>

                {/* Items — with word wrapping */}
                {(() => {
                  let lineIdx = 0;
                  return items.map((itemText, iIdx) => {
                    const currentItemIdx = globalItemIdx++;
                    const lines = wrapText(itemText);
                    const startLine = lineIdx;
                    lineIdx += lines.length;

                    return lines.map((line, li) => {
                      const iy = qy + paddingY + headerOffset + (startLine + li) * item.lineHeight;
                      if (iy + item.lineHeight > qy + cellHeight - 4) return null;
                      const prefix = li === 0 ? '\u2022 ' : '  ';
                      const textX = qx + paddingX + bulletIndent;
                      return (
                        <AnimatedElement
                          key={`item-${uid}-${q.key}-${iIdx}-${li}`}
                          animate={animate}
                          element="text"
                          x={textX}
                          y={iy + item.lineHeight * 0.7}
                          fontSize={item.fontSize}
                          fontFamily={item.fontFamily}
                          fill={item.fill}
                          style={{ pointerEvents: 'none' }}
                          variants={itemVariants}
                          custom={currentItemIdx}
                        >
                          {prefix}{line}
                        </AnimatedElement>
                      );
                    });
                  });
                })()}
              </motion.g>
            );
          })}
          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'matrix',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                const num = typeof v === 'number' ? v : parseFloat(String(v));
                if (isNaN(num)) return null;
                return Math.min(Math.max(num, 0), 1) * innerWidth;
              },
              resolveY: (v) => {
                const num = typeof v === 'number' ? v : parseFloat(String(v));
                if (isNaN(num)) return null;
                return Math.min(Math.max(num, 0), 1) * innerHeight;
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              {data.label}
            </div>
            <div>Items: {data.count}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
