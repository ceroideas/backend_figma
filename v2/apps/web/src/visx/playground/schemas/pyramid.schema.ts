import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const pyramidSchema: ChartSchema = {
  chartType: 'pyramid',
  styleControls: [
    { key: 'bar.male', label: 'Male bar color', category: 'Colors', type: 'color' },
    { key: 'bar.female', label: 'Female bar color', category: 'Colors', type: 'color' },
    { key: 'divider.stroke', label: 'Divider color', category: 'Colors', type: 'color' },
    { key: 'bar.gap', label: 'Bar gap', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'bar.borderRadius', label: 'Corner radius', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'divider.width', label: 'Divider width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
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
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.08;
    const pyramidVariants: Variants = {
      hidden: { scaleX: 0, transformOrigin: 'center' },
      visible: (i: number) => ({
        scaleX: 1,
        transformOrigin: 'center',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    return { pyramidVariants };
  },
};
