import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const accretiondilutionSchema: ChartSchema = {
  chartType: 'accretiondilution',
  styleControls: [
    { key: 'bar.borderRadius', label: 'Bar corner radius', category: 'Layout', type: 'number', min: 0, max: 16, step: 1 },
    { key: 'bar.innerPadding', label: 'Bar inner padding', category: 'Layout', type: 'number', min: 0, max: 0.5, step: 0.01 },
    { key: 'referenceLine.strokeWidth', label: 'Reference line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'referenceLine.labelFontSize', label: 'Reference label size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'impactLabel.fontSize', label: 'Impact label size', category: 'Layout', type: 'number', min: 7, max: 14, step: 1 },
    { key: 'legend.itemGap', label: 'Legend item gap', category: 'Layout', type: 'number', min: 4, max: 40, step: 2 },
    { key: 'legend.dotSize', label: 'Legend dot size', category: 'Layout', type: 'number', min: 4, max: 16, step: 1 },
    { key: 'legend.fontSize', label: 'Legend font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.12, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.04;

    const barVariants: Variants = {
      hidden: { scaleY: 0, transformOrigin: 'bottom' },
      visible: (i: number) => ({
        scaleY: 1,
        transformOrigin: 'bottom',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const lineVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { delay: 0.6, duration, ease: [0.25, 0.1, 0.25, 1] },
      },
    };

    return { barVariants, lineVariants };
  },
};
