import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const funnelSchema: ChartSchema = {
  chartType: 'funnel',
  styleControls: [
    { key: 'stageGap', label: 'Stage gap', category: 'Layout', type: 'number', min: 0, max: 20, step: 1 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 8, max: 24, step: 1 },
    { key: 'value.fontSize', label: 'Value font size', category: 'Layout', type: 'number', min: 8, max: 20, step: 1 },
    { key: 'percentage.fontSize', label: 'Percentage font size', category: 'Layout', type: 'number', min: 6, max: 18, step: 1 },
    { key: 'percentage.opacity', label: 'Percentage opacity', category: 'Colors', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.8, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.36, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.12;

    const stageVariants: Variants = {
      hidden: { opacity: 0, scaleY: 0.3 },
      visible: (i: number) => ({
        opacity: 1,
        scaleY: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: i * stagger + 0.3,
          duration: duration * 0.67,
          ease: 'easeOut',
        },
      }),
    };

    return { stageVariants, labelVariants };
  },
};
