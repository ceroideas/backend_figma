import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const correlationmatrixSchema: ChartSchema = {
  chartType: 'correlationmatrix',
  styleControls: [
    { key: 'positiveColor', label: 'Positive color', category: 'Colors', type: 'color' },
    { key: 'negativeColor', label: 'Negative color', category: 'Colors', type: 'color' },
    { key: 'neutralColor', label: 'Neutral color', category: 'Colors', type: 'color' },
    { key: 'cellStroke', label: 'Cell stroke color', category: 'Colors', type: 'color' },
    { key: 'diagonalFill', label: 'Diagonal fill color', category: 'Colors', type: 'color' },
    { key: 'axisLabel.fill', label: 'Axis label color', category: 'Colors', type: 'color' },
    { key: 'cellStrokeWidth', label: 'Cell stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'cellLabel.fontSize', label: 'Cell label font size', category: 'Layout', type: 'number', min: 7, max: 16, step: 1 },
    { key: 'axisLabel.fontSize', label: 'Axis label font size', category: 'Layout', type: 'number', min: 7, max: 16, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 120, step: 4 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 4 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.2, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.18, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.06;
    const cellVariants: Variants = {
      hidden: { opacity: 0, scale: 0.8 },
      visible: (diag: number) => ({
        opacity: 1,
        scale: 1,
        transition: {
          delay: stagger * diag,
          duration,
          ease: 'easeOut',
        },
      }),
    };
    const textVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (diag: number) => ({
        opacity: 1,
        transition: {
          delay: stagger * diag + 0.2,
          duration,
          ease: 'easeOut',
        },
      }),
    };
    return { cellVariants, textVariants };
  },
};
