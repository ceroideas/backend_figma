import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const donutSchema: ChartSchema = {
  chartType: 'donut',
  styleControls: [
    { key: 'innerRadiusRatio', label: 'Inner radius ratio', category: 'Layout', type: 'number', min: 0, max: 0.9, step: 0.01 },
    { key: 'padAngle', label: 'Pad angle', category: 'Layout', type: 'number', min: 0, max: 0.1, step: 0.005 },
    { key: 'cornerRadius', label: 'Corner radius', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'centerLabel.fontSize', label: 'Center font size', category: 'Typography', type: 'number', min: 14, max: 36, step: 1 },
    { key: 'centerSub.fontSize', label: 'Subtitle font size', category: 'Typography', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'label.fontSize', label: 'Slice label size', category: 'Typography', type: 'number', min: 8, max: 18, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.08;
    const arcVariants: Variants = {
      hidden: { opacity: 0, scale: 0.8 },
      visible: (i: number) => ({
        opacity: 1,
        scale: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    return { arcVariants };
  },
};
