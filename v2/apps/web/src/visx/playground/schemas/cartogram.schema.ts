import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const cartogramSchema: ChartSchema = {
  chartType: 'cartogram',
  styleControls: [
    { key: 'hexStroke', label: 'Hex stroke color', category: 'Colors', type: 'color' },
    { key: 'hexStrokeWidth', label: 'Hex stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
    { key: 'labelDark.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 7, max: 16, step: 1 },
    { key: 'legendLabel.fontSize', label: 'Legend font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 0.9, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.06, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.3;
    const stagger = (params.stagger as number) ?? 0.02;
    const hexVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };
    return { hexVariants };
  },
};
