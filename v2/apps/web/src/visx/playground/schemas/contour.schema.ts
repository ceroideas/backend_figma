import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const contourSchema: ChartSchema = {
  chartType: 'contour',
  styleControls: [
    { key: 'dot.color', label: 'Dot color', category: 'Colors', type: 'color' },
    { key: 'dot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 1, max: 8, step: 0.5 },
    { key: 'dot.opacity', label: 'Dot opacity', category: 'Layout', type: 'number', min: 0.05, max: 1, step: 0.05 },
    { key: 'legend.fontSize', label: 'Legend font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.045, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.015;
    const ease: [number, number, number, number] = [0.25, 0.1, 0.25, 1];
    const contourVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease,
        },
      }),
    };
    const dotVariants: Variants = {
      hidden: { opacity: 0, scale: 0 },
      visible: (i: number) => ({
        opacity: 1,
        scale: 1,
        transition: {
          delay: 0.8 + i * 0.005,
          duration: duration * 0.7,
          ease,
        },
      }),
    };
    return { contourVariants, dotVariants };
  },
};
