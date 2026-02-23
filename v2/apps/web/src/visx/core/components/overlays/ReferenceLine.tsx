import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTheme } from '../../theme/ThemeContext';
import { useChartInView } from '../../motion/InViewContext';

export interface ReferenceLineProps {
  /** Data value (converted to pixel position via scale) */
  value: number;
  /** visx/d3 scale function: value -> pixel */
  scale: (v: number) => number | undefined;
  orientation?: 'horizontal' | 'vertical';
  /** innerWidth (horizontal) or innerHeight (vertical) */
  length: number;
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  label?: string;
  labelPosition?: 'start' | 'end';
  labelOffset?: number;
  labelFontSize?: number;
  animate?: boolean;
}

const fadeVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4 } },
};

export function ReferenceLine({
  value,
  scale,
  orientation = 'horizontal',
  length,
  stroke,
  strokeWidth = 1,
  strokeDasharray = '4 3',
  label,
  labelPosition = 'end',
  labelOffset = 4,
  labelFontSize = 11,
  animate = false,
}: ReferenceLineProps) {
  const { tokens } = useTheme();
  const prefersReduced = useReducedMotion();
  const inView = useChartInView();
  const color = stroke ?? tokens.colors.textMuted;
  const px = scale(value);
  if (px == null || !isFinite(px)) return null;

  const isH = orientation === 'horizontal';
  const lineProps = isH
    ? { x1: 0, y1: px, x2: length, y2: px }
    : { x1: px, y1: 0, x2: px, y2: length };

  const labelX = isH
    ? (labelPosition === 'end' ? length + labelOffset : -labelOffset)
    : px;
  const labelY = isH
    ? px
    : (labelPosition === 'end' ? length + labelOffset + labelFontSize : -labelOffset);
  const textAnchor = isH
    ? (labelPosition === 'end' ? 'start' : 'end')
    : 'middle';

  const content = (
    <>
      <line {...lineProps} stroke={color} strokeWidth={strokeWidth} strokeDasharray={strokeDasharray} />
      {label && (
        <text
          x={labelX}
          y={labelY}
          dy="0.35em"
          fontSize={labelFontSize}
          fontFamily={tokens.fonts.ui}
          fill={color}
          textAnchor={textAnchor}
          pointerEvents="none"
        >
          {label}
        </text>
      )}
    </>
  );

  if (animate && !prefersReduced) {
    return (
      <motion.g variants={fadeVariants} initial="hidden" animate={inView ? 'visible' : 'hidden'}>
        {content}
      </motion.g>
    );
  }
  return <g>{content}</g>;
}
