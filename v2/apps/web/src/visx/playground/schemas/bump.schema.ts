import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const bumpSchema: ChartSchema = {
  chartType: 'bump',
  styleControls: [
    { key: 'strokeWidth', label: 'Line stroke width', category: 'Layout', type: 'number', min: 0.5, max: 8, step: 0.5 },
    { key: 'dotRadius', label: 'Dot radius', category: 'Layout', type: 'number', min: 1, max: 12, step: 0.5 },
    { key: 'dotStrokeWidth', label: 'Dot stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
    { key: 'legend.fontSize', label: 'Legend font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'legend.dotSize', label: 'Legend dot size', category: 'Layout', type: 'number', min: 4, max: 16, step: 1 },
    { key: 'legend.gap', label: 'Legend gap', category: 'Layout', type: 'number', min: 4, max: 48, step: 2 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 6, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.36, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 2;
    const stagger = (params.stagger as number) ?? 0.12;

    const pathVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: { pathLength: 1, opacity: 1 },
    };

    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: 1.5 + i * 0.03,
          duration: duration * 0.15,
          ease: 'easeOut',
        },
      }),
    };

    return { pathVariants, dotVariants, pathStagger: stagger };
  },
};
