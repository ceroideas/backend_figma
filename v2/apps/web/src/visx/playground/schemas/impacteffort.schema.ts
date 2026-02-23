import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const impacteffortSchema: ChartSchema = {
  chartType: 'impacteffort',
  styleControls: [
    { key: 'quadrantOpacity', label: 'Quadrant opacity', category: 'Colors', type: 'number', min: 0, max: 0.3, step: 0.01 },
    { key: 'midpointLine.strokeWidth', label: 'Midpoint line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'midpointLine.opacity', label: 'Midpoint line opacity', category: 'Colors', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'bubble.minRadius', label: 'Bubble min radius', category: 'Layout', type: 'number', min: 4, max: 24, step: 1 },
    { key: 'bubble.maxRadius', label: 'Bubble max radius', category: 'Layout', type: 'number', min: 12, max: 60, step: 1 },
    { key: 'bubble.strokeWidth', label: 'Bubble stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
    { key: 'bubble.opacity', label: 'Bubble opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'bubbleColor', label: 'Bubble color', category: 'Colors', type: 'color' },
    { key: 'quadrantLabels.fontSize', label: 'Quadrant label font size', category: 'Layout', type: 'number', min: 8, max: 20, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.1;

    const quadrantVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    const bubbleVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: 0.4 + i * 0.06,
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
          delay: 0.5 + i * 0.06,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    return { quadrantVariants, bubbleVariants, labelVariants };
  },
};
