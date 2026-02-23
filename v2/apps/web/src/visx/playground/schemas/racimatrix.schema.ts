import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const racimatrixSchema: ChartSchema = {
  chartType: 'racimatrix',
  styleControls: [
    { key: 'cellColors.R', label: 'Responsible (R) color', category: 'Colors', type: 'color' },
    { key: 'cellColors.A', label: 'Accountable (A) color', category: 'Colors', type: 'color' },
    { key: 'cellColors.C', label: 'Consulted (C) color', category: 'Colors', type: 'color' },
    { key: 'cellPadding', label: 'Cell padding', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 100, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 200, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.15, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.03;
    const cellVariants: Variants = {
      hidden: { opacity: 0, scale: 0.8 },
      visible: (i: number) => ({
        opacity: 1,
        scale: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };
    return { cellVariants };
  },
};
