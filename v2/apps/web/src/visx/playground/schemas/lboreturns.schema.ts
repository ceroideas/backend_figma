import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const lboreturnsSchema: ChartSchema = {
  chartType: 'lboreturns',
  styleControls: [
    { key: 'bar.totalColor', label: 'Total bar color', category: 'Colors', type: 'color' },
    { key: 'bar.positiveColor', label: 'Positive bar color', category: 'Colors', type: 'color' },
    { key: 'bar.negativeColor', label: 'Negative bar color', category: 'Colors', type: 'color' },
    { key: 'bar.borderRadius', label: 'Corner radius', category: 'Layout', type: 'number', min: 0, max: 16, step: 1 },
    { key: 'bar.opacity', label: 'Bar opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'connector.stroke', label: 'Connector color', category: 'Colors', type: 'color' },
    { key: 'connector.strokeWidth', label: 'Connector stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 7, max: 18, step: 1 },
    { key: 'annotation.fontSize', label: 'Annotation font size', category: 'Layout', type: 'number', min: 8, max: 20, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.1;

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
        transition: { delay: i * stagger + 0.25, duration },
      }),
    };

    return { barVariants, labelVariants };
  },
};
