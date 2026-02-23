import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const varianceanalysisSchema: ChartSchema = {
  chartType: 'varianceanalysis',
  styleControls: [
    { key: 'bar.budget', label: 'Budget bar color', category: 'Colors', type: 'color' },
    { key: 'bar.actual', label: 'Actual bar color', category: 'Colors', type: 'color' },
    { key: 'bar.favorable', label: 'Favorable color', category: 'Colors', type: 'color' },
    { key: 'bar.unfavorable', label: 'Unfavorable color', category: 'Colors', type: 'color' },
    { key: 'varianceLabel.favorable', label: 'Favorable label color', category: 'Colors', type: 'color' },
    { key: 'varianceLabel.unfavorable', label: 'Unfavorable label color', category: 'Colors', type: 'color' },
    { key: 'categoryLabel.fill', label: 'Category label color', category: 'Colors', type: 'color' },
    { key: 'bar.height', label: 'Bar height', category: 'Layout', type: 'number', min: 4, max: 32, step: 1 },
    { key: 'bar.gap', label: 'Bar gap', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'bar.opacity', label: 'Bar opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'bar.borderRadius', label: 'Bar border radius', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'varianceLabel.fontSize', label: 'Variance label font size', category: 'Layout', type: 'number', min: 6, max: 16, step: 1 },
    { key: 'categoryLabel.fontSize', label: 'Category label font size', category: 'Layout', type: 'number', min: 6, max: 16, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 120, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.07;

    const barVariants: Variants = {
      hidden: { scaleX: 0, transformOrigin: 'left' },
      visible: (i: number) => ({
        scaleX: 1,
        transformOrigin: 'left',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: 0.3 + i * 0.07, duration, ease: 'easeOut' },
      }),
    };

    const legendVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { delay: 0.5, duration, ease: 'easeOut' },
      },
    };

    return { barVariants, labelVariants, legendVariants };
  },
};
