import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const correlationSchema: ChartSchema = {
  chartType: 'correlation',
  styleControls: [
    { key: 'positiveColor', label: 'Positive color', category: 'Colors', type: 'color' },
    { key: 'negativeColor', label: 'Negative color', category: 'Colors', type: 'color' },
    { key: 'zeroColor', label: 'Zero color', category: 'Colors', type: 'color' },
    { key: 'label.fill', label: 'Label color', category: 'Colors', type: 'color' },
    { key: 'valueText.fill', label: 'Value text color', category: 'Colors', type: 'color' },
    { key: 'cellPadding', label: 'Cell padding', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 7, max: 18, step: 1 },
    { key: 'valueText.fontSize', label: 'Value font size', category: 'Layout', type: 'number', min: 7, max: 16, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 120, step: 4 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 200, step: 4 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.2, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.09, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.03;
    const cellVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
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
