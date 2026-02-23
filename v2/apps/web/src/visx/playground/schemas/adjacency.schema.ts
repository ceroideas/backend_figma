import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const adjacencySchema: ChartSchema = {
  chartType: 'adjacency',
  styleControls: [
    { key: 'cellPadding', label: 'Cell padding', category: 'Layout', type: 'number', min: 0, max: 6, step: 1 },
    { key: 'cellRadius', label: 'Cell corner radius', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'axisLabel.fontSize', label: 'Axis label size', category: 'Layout', type: 'number', min: 7, max: 14, step: 1 },
    { key: 'headerLabel.fontSize', label: 'Header label size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'valueText.fontSize', label: 'Value text size', category: 'Layout', type: 'number', min: 7, max: 14, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 120, step: 4 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 4 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.05, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.12, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.35;
    const stagger = (params.stagger as number) ?? 0.04;

    const cellVariants: Variants = {
      hidden: { opacity: 0, scale: 0.6 },
      visible: (diag: number) => ({
        opacity: 1,
        scale: 1,
        transition: {
          delay: diag * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    return { cellVariants };
  },
};
