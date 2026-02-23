import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const semicircleSchema: ChartSchema = {
  chartType: 'semicircle',
  styleControls: [
    { key: 'fillColor', label: 'Fill color', category: 'Colors', type: 'color' },
    { key: 'backgroundArcColor', label: 'Background arc color', category: 'Colors', type: 'color' },
    { key: 'centerLabel.fill', label: 'Center label color', category: 'Colors', type: 'color' },
    { key: 'centerLabel.fontSize', label: 'Center label font size', category: 'Layout', type: 'number', min: 20, max: 72, step: 2 },
    { key: 'centerSub.fill', label: 'Sub-label color', category: 'Colors', type: 'color' },
    { key: 'centerSub.fontSize', label: 'Sub-label font size', category: 'Layout', type: 'number', min: 8, max: 24, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 4, step: 0.1 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.2;

    const arcVariants: Variants = {
      hidden: { opacity: 0, pathLength: 0 },
      visible: {
        opacity: 1,
        pathLength: 1,
        transition: {
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      },
    };

    const centerTextVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { delay: 0.6, duration: duration * 0.42, ease: 'easeOut' },
      },
    };

    return { arcVariants, centerTextVariants };
  },
};
