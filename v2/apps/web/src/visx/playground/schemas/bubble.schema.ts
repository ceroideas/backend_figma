import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const bubbleSchema: ChartSchema = {
  chartType: 'bubble',
  styleControls: [
    { key: 'bubble.opacity', label: 'Bubble opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'bubble.minRadius', label: 'Min radius', category: 'Layout', type: 'number', min: 2, max: 20, step: 1 },
    { key: 'bubble.maxRadius', label: 'Max radius', category: 'Layout', type: 'number', min: 10, max: 80, step: 2 },
    { key: 'bubble.strokeWidth', label: 'Stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 7, max: 16, step: 1 },
    { key: 'label.minRadiusForLabel', label: 'Min radius for label', category: 'Layout', type: 'number', min: 4, max: 40, step: 1 },
    { key: 'legend.fontSize', label: 'Legend font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'legend.dotSize', label: 'Legend dot size', category: 'Layout', type: 'number', min: 4, max: 16, step: 1 },
    { key: 'legend.gap', label: 'Legend gap', category: 'Layout', type: 'number', min: 4, max: 48, step: 2 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.8, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.15, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.05;

    const bubbleVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: stagger * i,
          duration,
          ease: [0.34, 1.56, 0.64, 1],
        },
      }),
    };

    return { bubbleVariants };
  },
};
