import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const slopeSchema: ChartSchema = {
  chartType: 'slope',
  styleControls: [
    { key: 'improved.color', label: 'Improved color', category: 'Colors', type: 'color' },
    { key: 'declined.color', label: 'Declined color', category: 'Colors', type: 'color' },
    { key: 'neutral.color', label: 'Neutral color', category: 'Colors', type: 'color' },
    { key: 'lineWidth', label: 'Line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'dotRadius', label: 'Dot radius', category: 'Layout', type: 'number', min: 1, max: 10, step: 0.5 },
    { key: 'label.color', label: 'Label color', category: 'Colors', type: 'color' },
    { key: 'label.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'yearLabel.color', label: 'Year label color', category: 'Colors', type: 'color' },
    { key: 'yearLabel.fontSize', label: 'Year label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 4, step: 0.1 },
    { key: 'motion.stagger', label: 'Line stagger', category: 'Animation', type: 'number', min: 0, max: 0.5, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.2;
    const stagger = (params.stagger as number) ?? 0.08;

    const lineVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: {
        pathLength: 1,
        opacity: 1,
      },
    };

    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: 1.0 + i * 0.05,
          duration: duration * 0.25,
          ease: 'easeOut',
        },
      }),
    };

    return { lineVariants, dotVariants };
  },
};
