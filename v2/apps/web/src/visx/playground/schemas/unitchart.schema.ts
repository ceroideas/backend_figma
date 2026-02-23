import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const unitchartSchema: ChartSchema = {
  chartType: 'unitchart',
  styleControls: [
    { key: 'rowLabel.fill', label: 'Row label color', category: 'Colors', type: 'color' },
    { key: 'countLabel.fill', label: 'Count label color', category: 'Colors', type: 'color' },
    { key: 'unitGap', label: 'Unit gap', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'unitCornerRadius', label: 'Unit corner radius', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'unitOpacity', label: 'Unit opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'rowLabel.fontSize', label: 'Row label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'countLabel.fontSize', label: 'Count label font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 200, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.05, max: 2, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.2, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.25;
    const stagger = (params.stagger as number) ?? 0.04;

    const unitVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: i * stagger, duration, ease: [0.34, 1.56, 0.64, 1] },
      }),
    };

    const rowLabelVariants: Variants = {
      hidden: { opacity: 0, x: -8 },
      visible: (row: number) => ({
        opacity: 1,
        x: 0,
        transition: { delay: row * stagger, duration, ease: 'easeOut' },
      }),
    };

    return { unitVariants, rowLabelVariants };
  },
};
