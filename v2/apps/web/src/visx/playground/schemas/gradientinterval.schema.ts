import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const gradientintervalSchema: ChartSchema = {
  chartType: 'gradient-interval',
  styleControls: [
    { key: 'band95.fill', label: 'Band color', category: 'Colors', type: 'color' },
    { key: 'dot.fill', label: 'Dot color', category: 'Colors', type: 'color' },
    { key: 'grid.stroke', label: 'Grid color', category: 'Colors', type: 'color' },
    { key: 'band95.opacity', label: '95% opacity', category: 'Layout', type: 'number', min: 0.05, max: 0.5, step: 0.05 },
    { key: 'band80.opacity', label: '80% opacity', category: 'Layout', type: 'number', min: 0.1, max: 0.7, step: 0.05 },
    { key: 'band50.opacity', label: '50% opacity', category: 'Layout', type: 'number', min: 0.2, max: 1, step: 0.05 },
    { key: 'dot.radius', label: 'Dot size', category: 'Layout', type: 'number', min: 3, max: 10, step: 0.5 },
    { key: 'margin.left', label: 'Label margin', category: 'Layout', type: 'number', min: 60, max: 200, step: 5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.08;
    const rowVariants: Variants = {
      hidden: { opacity: 0, x: -20 },
      visible: (i: number) => ({
        opacity: 1,
        x: 0,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    return { rowVariants };
  },
};
