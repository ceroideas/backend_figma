import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const groupedbarSchema: ChartSchema = {
  chartType: 'groupedbar',
  styleControls: [
    { key: 'bar.colors.actual', label: 'Actual color', category: 'Colors', type: 'color' },
    { key: 'bar.colors.budget', label: 'Budget color', category: 'Colors', type: 'color' },
    { key: 'bar.colors.forecast', label: 'Forecast color', category: 'Colors', type: 'color' },
    { key: 'bar.borderRadius', label: 'Corner radius', category: 'Layout', type: 'number', min: 0, max: 16, step: 1 },
    { key: 'bar.innerPadding', label: 'Inner padding', category: 'Layout', type: 'number', min: 0, max: 0.5, step: 0.01 },
    { key: 'legend.itemGap', label: 'Legend item gap', category: 'Layout', type: 'number', min: 4, max: 40, step: 1 },
    { key: 'legend.dotSize', label: 'Legend dot size', category: 'Layout', type: 'number', min: 4, max: 16, step: 1 },
    { key: 'legend.fontSize', label: 'Legend font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.12, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.04;

    const groupedBarVariants: Variants = {
      hidden: { scaleY: 0, transformOrigin: 'bottom' },
      visible: (i: number) => ({
        scaleY: 1,
        transformOrigin: 'bottom',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    return { groupedBarVariants };
  },
};
