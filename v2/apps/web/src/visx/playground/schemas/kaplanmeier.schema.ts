import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const kaplanmeierSchema: ChartSchema = {
  chartType: 'kaplanmeier',
  styleControls: [
    { key: 'lineWidth', label: 'Line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'censorTick.length', label: 'Censor tick length', category: 'Layout', type: 'number', min: 2, max: 20, step: 1 },
    { key: 'censorTick.strokeWidth', label: 'Censor tick stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'legend.fontSize', label: 'Legend font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'legend.dotSize', label: 'Legend dot size', category: 'Layout', type: 'number', min: 4, max: 20, step: 1 },
    { key: 'legend.gap', label: 'Legend item gap', category: 'Layout', type: 'number', min: 8, max: 48, step: 2 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 4.5, step: 0.1 },
    { key: 'motion.stagger', label: 'Group stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.9, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.5;
    const stagger = (params.stagger as number) ?? 0.3;

    const lineVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: (groupIndex: number) => ({
        pathLength: 1,
        opacity: 1,
        transition: {
          pathLength: {
            delay: groupIndex * stagger,
            duration,
            ease: [0.25, 0.1, 0.25, 1],
          },
          opacity: {
            delay: groupIndex * stagger,
            duration,
          },
        },
      }),
    };

    const censorVariants: Variants = {
      hidden: { opacity: 0, scaleY: 0 },
      visible: (i: number) => ({
        opacity: 1,
        scaleY: 1,
        transition: {
          delay: 0.8 + i * 0.06,
          duration,
          ease: 'easeOut',
        },
      }),
    };

    return { lineVariants, censorVariants };
  },
};
