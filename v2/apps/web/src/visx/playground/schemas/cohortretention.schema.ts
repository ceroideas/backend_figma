import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const cohortretentionSchema: ChartSchema = {
  chartType: 'cohortretention',
  styleControls: [
    { key: 'cellText.fill', label: 'Cell text color', category: 'Colors', type: 'color' },
    { key: 'rowLabel.fill', label: 'Row label color', category: 'Colors', type: 'color' },
    { key: 'colLabel.fill', label: 'Column label color', category: 'Colors', type: 'color' },
    { key: 'avgLabel.fill', label: 'Average label color', category: 'Colors', type: 'color' },
    { key: 'cellRadius', label: 'Cell corner radius', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'cellPadding', label: 'Cell padding', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'cellText.fontSize', label: 'Cell font size', category: 'Layout', type: 'number', min: 7, max: 16, step: 1 },
    { key: 'rowLabel.fontSize', label: 'Row label font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'colLabel.fontSize', label: 'Column label font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.05, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.024, step: 0.002 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.35;
    const stagger = (params.stagger as number) ?? 0.008;
    const cellVariants: Variants = {
      hidden: { opacity: 0, scale: 0.6 },
      visible: (i: number) => ({
        opacity: 1,
        scale: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    return { cellVariants };
  },
};
