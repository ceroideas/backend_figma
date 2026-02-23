import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const icicleSchema: ChartSchema = {
  chartType: 'icicle',
  styleControls: [
    { key: 'childOpacity', label: 'Child opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'stroke', label: 'Stroke color', category: 'Colors', type: 'color' },
    { key: 'strokeWidth', label: 'Stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 8, max: 20, step: 1 },
    { key: 'valueLabel.fontSize', label: 'Value label font size', category: 'Layout', type: 'number', min: 7, max: 18, step: 1 },
    { key: 'levelPadding', label: 'Level padding', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay (per depth)', category: 'Animation', type: 'number', min: 0, max: 1.5, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.5;

    const rectVariants: Variants = {
      hidden: ({ depth }: { depth: number; indexInLevel: number }) => ({
        y: depth * -30,
        opacity: 0,
      }),
      visible: ({
        depth,
        indexInLevel,
      }: {
        depth: number;
        indexInLevel: number;
      }) => ({
        y: 0,
        opacity: 1,
        transition: {
          delay: depth * stagger + indexInLevel * 0.03,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    return { rectVariants };
  },
};
