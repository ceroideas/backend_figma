import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const packSchema: ChartSchema = {
  chartType: 'pack',
  styleControls: [
    { key: 'groupStroke', label: 'Group border color', category: 'Colors', type: 'color' },
    { key: 'textColorLight', label: 'Label color (dark bg)', category: 'Colors', type: 'color' },
    { key: 'textColorDark', label: 'Label color (light bg)', category: 'Colors', type: 'color' },
    { key: 'leafOpacity', label: 'Leaf opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'groupStrokeWidth', label: 'Group border width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'minCircleRadiusForLabel', label: 'Min radius for label', category: 'Layout', type: 'number', min: 8, max: 40, step: 2 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.15, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.03;
    const circleVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    return { circleVariants };
  },
};
