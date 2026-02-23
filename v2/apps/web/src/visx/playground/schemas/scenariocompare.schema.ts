import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const scenariocompareSchema: ChartSchema = {
  chartType: 'scenariocompare',
  styleControls: [
    { key: 'bar.bear', label: 'Bear scenario color', category: 'Colors', type: 'color' },
    { key: 'bar.base', label: 'Base scenario color', category: 'Colors', type: 'color' },
    { key: 'bar.bull', label: 'Bull scenario color', category: 'Colors', type: 'color' },
    { key: 'bar.borderRadius', label: 'Corner radius', category: 'Layout', type: 'number', min: 0, max: 16, step: 1 },
    { key: 'bar.gap', label: 'Bar gap', category: 'Layout', type: 'number', min: 0, max: 20, step: 1 },
    { key: 'bar.opacity', label: 'Bar opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'valueLabel.fill', label: 'Value label color', category: 'Colors', type: 'color' },
    { key: 'valueLabel.fontSize', label: 'Value label font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'legendLabel.fill', label: 'Legend label color', category: 'Colors', type: 'color' },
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
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: 0.3 + i * 0.05, duration, ease: 'easeOut' },
      }),
    };

    const legendVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { delay: 0.6, duration, ease: 'easeOut' },
      },
    };

    return { barVariants, labelVariants, legendVariants };
  },
};
