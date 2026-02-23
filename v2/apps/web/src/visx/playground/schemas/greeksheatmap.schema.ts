import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const greeksheatmapSchema: ChartSchema = {
  chartType: 'greeksheatmap',
  styleControls: [
    { key: 'cellRadius', label: 'Cell corner radius', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'cellPadding', label: 'Cell padding', category: 'Layout', type: 'number', min: 0, max: 10, step: 1 },
    { key: 'atmHighlight.strokeWidth', label: 'ATM highlight stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'cellValueLabel.fontSize', label: 'Cell value font size', category: 'Layout', type: 'number', min: 7, max: 16, step: 1 },
    { key: 'rowLabel.fontSize', label: 'Row label font size', category: 'Layout', type: 'number', min: 7, max: 18, step: 1 },
    { key: 'colLabel.fontSize', label: 'Column label font size', category: 'Layout', type: 'number', min: 7, max: 18, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 120, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 120, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 0.9, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.045, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.3;
    const stagger = (params.stagger as number) ?? 0.015;

    const cellVariants: Variants = {
      hidden: { opacity: 0, scale: 0.8 },
      visible: (i: number) => ({
        opacity: 1,
        scale: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const legendVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { delay: 1.0, duration, ease: 'easeOut' },
      },
    };

    return { cellVariants, legendVariants };
  },
};
