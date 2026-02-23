import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const mergerconsequencesSchema: ChartSchema = {
  chartType: 'mergerconsequences',
  styleControls: [
    { key: 'changeLabel.positiveColor', label: 'Positive change color', category: 'Colors', type: 'color' },
    { key: 'changeLabel.negativeColor', label: 'Negative change color', category: 'Colors', type: 'color' },
    { key: 'bar.borderRadius', label: 'Bar corner radius', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'bar.innerPadding', label: 'Bar inner padding', category: 'Layout', type: 'number', min: 0, max: 0.5, step: 0.05 },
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
    const stagger = (params.stagger as number) ?? 0.05;
    const barVariants: Variants = {
      hidden: { scaleY: 0, transformOrigin: 'bottom' },
      visible: (i: number) => ({
        scaleY: 1,
        transformOrigin: 'bottom',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    const labelVariants: Variants = {
      hidden: { opacity: 0, y: 6 },
      visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: { delay: 0.3 + i * 0.05, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    return { barVariants, labelVariants };
  },
};
