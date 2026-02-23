import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const gaugeSchema: ChartSchema = {
  chartType: 'gauge',
  styleControls: [
    { key: 'needle.strokeWidth', label: 'Needle stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'arc.strokeWidth', label: 'Arc stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'centerLabel.fontSize', label: 'Center label font size', category: 'Layout', type: 'number', min: 16, max: 64, step: 1 },
    { key: 'subLabel.fontSize', label: 'Sub-label font size', category: 'Layout', type: 'number', min: 8, max: 20, step: 1 },
    { key: 'tick.strokeWidth', label: 'Tick stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'tick.labelFontSize', label: 'Tick label font size', category: 'Layout', type: 'number', min: 7, max: 16, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3.6, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.2;
    const stagger = (params.stagger as number) ?? 0.1;

    const needleVariants: Variants = {
      hidden: { rotate: -135 },
      visible: {
        rotate: 0,
        transition: {
          type: 'spring',
          stiffness: 80,
          damping: 15,
          duration,
        },
      },
    };

    const arcVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: i * stagger,
          duration: duration * 0.33,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    const centerTextVariants: Variants = {
      hidden: { opacity: 0, scale: 0.6 },
      visible: {
        opacity: 1,
        scale: 1,
        transition: { delay: 0.6, duration: duration * 0.42, ease: 'easeOut' },
      },
    };

    return { needleVariants, arcVariants, centerTextVariants };
  },
};
