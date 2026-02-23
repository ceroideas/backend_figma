import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const hexbinSchema: ChartSchema = {
  chartType: 'hexbin',
  styleControls: [
    { key: 'hex.stroke', label: 'Hex stroke color', category: 'Colors', type: 'color' },
    { key: 'hex.strokeWidth', label: 'Hex stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'hex.opacity', label: 'Hex opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'legend.fontSize', label: 'Legend font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'legend.barHeight', label: 'Legend bar height', category: 'Layout', type: 'number', min: 4, max: 24, step: 1 },
    { key: 'legend.barWidth', label: 'Legend bar width', category: 'Layout', type: 'number', min: 80, max: 400, step: 10 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 0.9, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.09, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.3;
    const stagger = (params.stagger as number) ?? 0.03;

    const hexVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease: [0.34, 1.56, 0.64, 1],
        },
      }),
    };

    return { hexVariants };
  },
};
