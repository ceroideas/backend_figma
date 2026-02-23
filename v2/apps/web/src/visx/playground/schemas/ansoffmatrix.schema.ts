import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const ansoffmatrixSchema: ChartSchema = {
  chartType: 'ansoffmatrix',
  styleControls: [
    { key: 'cellFillOpacity', label: 'Cell fill opacity', category: 'Colors', type: 'number', min: 0.02, max: 0.3, step: 0.01 },
    { key: 'cellRadius', label: 'Cell corner radius', category: 'Layout', type: 'number', min: 0, max: 16, step: 1 },
    { key: 'gap', label: 'Cell gap', category: 'Layout', type: 'number', min: 0, max: 20, step: 1 },
    { key: 'header.fontSize', label: 'Header font size', category: 'Layout', type: 'number', min: 9, max: 18, step: 1 },
    { key: 'description.fontSize', label: 'Description font size', category: 'Layout', type: 'number', min: 7, max: 14, step: 1 },
    { key: 'axisLabel.fontSize', label: 'Axis label size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'badge.fontSize', label: 'Badge font size', category: 'Layout', type: 'number', min: 7, max: 14, step: 1 },
    { key: 'badge.height', label: 'Badge height', category: 'Layout', type: 'number', min: 10, max: 28, step: 1 },
    { key: 'badge.radius', label: 'Badge corner radius', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.45, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.15;

    const cellVariants: Variants = {
      hidden: { opacity: 0, scale: 0.85 },
      visible: (i: number) => ({
        opacity: 1,
        scale: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const contentVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: 0.5 + i * 0.1, duration, ease: 'easeOut' },
      }),
    };

    return { cellVariants, contentVariants };
  },
};
