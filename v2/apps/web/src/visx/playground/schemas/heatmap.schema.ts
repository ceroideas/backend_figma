import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const heatmapSchema: ChartSchema = {
  chartType: 'heatmap',
  styleControls: [
    { key: 'colorRange.0', label: 'Min color', category: 'Colors', type: 'color' },
    { key: 'colorRange.1', label: 'Max color', category: 'Colors', type: 'color' },
    { key: 'cellRadius', label: 'Cell radius', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'cellPadding', label: 'Cell padding', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'rowLabel.fontSize', label: 'Row label size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'colLabel.fontSize', label: 'Col label size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.1, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.02;
    const cellVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    return { cellVariants };
  },
};
