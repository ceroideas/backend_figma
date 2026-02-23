import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const barSchema: ChartSchema = {
  chartType: 'bar',
  styleControls: [
    { key: 'bar.primary', label: 'Bar color', category: 'Colors', type: 'color' },
    { key: 'bar.secondary', label: 'Hover color', category: 'Colors', type: 'color' },
    { key: 'grid.stroke', label: 'Grid color', category: 'Colors', type: 'color' },
    { key: 'bar.borderRadius', label: 'Corner radius', category: 'Layout', type: 'number', min: 0, max: 16, step: 1 },
    { key: 'bar.gap', label: 'Bar gap', category: 'Layout', type: 'number', min: 0, max: 20, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.06;
    const variants: Variants = {
      hidden: { scaleY: 0, transformOrigin: 'bottom' },
      visible: (i: number) => ({
        scaleY: 1,
        transformOrigin: 'bottom',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    return { barVariants: variants };
  },
};
