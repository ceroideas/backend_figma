import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const pointfigureSchema: ChartSchema = {
  chartType: 'pointfigure',
  styleControls: [
    { key: 'xColor', label: 'X symbol color', category: 'Colors', type: 'color' },
    { key: 'oColor', label: 'O symbol color', category: 'Colors', type: 'color' },
    { key: 'grid.stroke', label: 'Grid color', category: 'Colors', type: 'color' },
    { key: 'symbol.fontSize', label: 'Symbol font size', category: 'Layout', type: 'number', min: 8, max: 28, step: 1 },
    { key: 'symbol.strokeWidth', label: 'Symbol stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.2, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.35;
    const stagger = (params.stagger as number) ?? 0.05;
    const symbolVariants: Variants = {
      hidden: { opacity: 0, scale: 0 },
      visible: ([colDelay, boxDelay]: [number, number]) => ({
        opacity: 1,
        scale: 1,
        transition: {
          delay: colDelay * stagger + boxDelay * 0.02,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };
    return { symbolVariants };
  },
};
