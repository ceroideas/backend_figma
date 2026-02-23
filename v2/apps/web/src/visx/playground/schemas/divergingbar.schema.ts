import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const divergingbarSchema: ChartSchema = {
  chartType: 'divergingbar',
  styleControls: [
    { key: 'bar.borderRadius', label: 'Bar border radius', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'centerLine.strokeWidth', label: 'Center line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'legend.fontSize', label: 'Legend font size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'legend.itemSpacing', label: 'Legend item spacing', category: 'Layout', type: 'number', min: 8, max: 32, step: 1 },
    { key: 'legend.dotSize', label: 'Legend dot size', category: 'Layout', type: 'number', min: 4, max: 16, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 240, step: 4 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.8, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.24, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.08;
    const ease: any = [0.25, 0.1, 0.25, 1];

    const barVariants: Variants = {
      hidden: { scaleX: 0 },
      visible: (i: number) => ({
        scaleX: 1,
        transition: { delay: i * stagger, duration, ease },
      }),
    };

    return { barVariants };
  },
};
