import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const confusionmatrixSchema: ChartSchema = {
  chartType: 'confusionmatrix',
  styleControls: [
    { key: 'lowColor', label: 'Low value color', category: 'Colors', type: 'color' },
    { key: 'highColor', label: 'High value color', category: 'Colors', type: 'color' },
    { key: 'axisLabel.fill', label: 'Axis label color', category: 'Colors', type: 'color' },
    { key: 'headerLabel.fill', label: 'Header label color', category: 'Colors', type: 'color' },
    { key: 'cellPadding', label: 'Cell padding', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'axisLabel.fontSize', label: 'Axis label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'headerLabel.fontSize', label: 'Header label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'valueText.fontSize', label: 'Value font size', category: 'Layout', type: 'number', min: 8, max: 20, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 120, step: 4 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.2, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.12, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.04;
    const cellVariants: Variants = {
      hidden: { opacity: 0, scale: 0.8 },
      visible: (i: number) => ({
        opacity: 1,
        scale: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };
    return { cellVariants };
  },
};
