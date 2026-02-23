import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const strategycanvasSchema: ChartSchema = {
  chartType: 'strategycanvas',
  styleControls: [
    { key: 'strokeWidth', label: 'Line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'dotRadius', label: 'Dot radius', category: 'Layout', type: 'number', min: 1, max: 12, step: 0.5 },
    { key: 'legend.textColor', label: 'Legend text color', category: 'Colors', type: 'color' },
    { key: 'legend.fontSize', label: 'Legend font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'legend.dotSize', label: 'Legend dot size', category: 'Layout', type: 'number', min: 4, max: 16, step: 1 },
    { key: 'legend.gap', label: 'Legend gap', category: 'Layout', type: 'number', min: 4, max: 48, step: 2 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 4, step: 0.1 },
    { key: 'motion.stagger', label: 'Series stagger', category: 'Animation', type: 'number', min: 0, max: 1, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.5;
    const stagger = (params.stagger as number) ?? 0.3;

    const pathVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: (seriesIndex: number) => ({
        pathLength: 1,
        opacity: 1,
        transition: {
          pathLength: {
            delay: seriesIndex * stagger,
            duration,
            ease: [0.25, 0.1, 0.25, 1],
          },
          opacity: {
            delay: seriesIndex * stagger,
            duration,
            ease: 'easeOut',
          },
        },
      }),
    };

    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (custom: { seriesIndex: number; dotIndex: number }) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: custom.seriesIndex * 0.3 + 1.5 + custom.dotIndex * 0.05,
          duration,
          ease: 'easeOut',
        },
      }),
    };

    return { pathVariants, dotVariants };
  },
};
