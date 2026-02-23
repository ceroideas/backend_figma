import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const steplineSchema: ChartSchema = {
  chartType: 'stepline',
  styleControls: [
    { key: 'lineColor', label: 'Line color', category: 'Colors', type: 'color' },
    { key: 'lineWidth', label: 'Line width', category: 'Layout', type: 'number', min: 0.5, max: 8, step: 0.5 },
    { key: 'dotRadius', label: 'Dot radius', category: 'Layout', type: 'number', min: 1, max: 12, step: 0.5 },
    { key: 'dotFill', label: 'Dot fill color', category: 'Colors', type: 'color' },
    { key: 'dotStroke', label: 'Dot stroke color', category: 'Colors', type: 'color' },
    { key: 'dotStrokeWidth', label: 'Dot stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 5, step: 0.1 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.8;

    const clipVariants: Variants = {
      hidden: { width: 0 },
      visible: { width: '100%' },
    };

    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: 1.2 + i * 0.05, duration, ease: 'easeOut' },
      }),
    };

    return { clipVariants, dotVariants };
  },
};
