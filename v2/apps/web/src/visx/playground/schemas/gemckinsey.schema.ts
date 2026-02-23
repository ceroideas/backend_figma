import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const gemckinseySchema: ChartSchema = {
  chartType: 'gemckinsey',
  styleControls: [
    { key: 'cellBorder.stroke', label: 'Cell border color', category: 'Colors', type: 'color' },
    { key: 'cellBorder.strokeWidth', label: 'Cell border width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'bubble.minRadius', label: 'Bubble min radius', category: 'Layout', type: 'number', min: 4, max: 24, step: 1 },
    { key: 'bubble.maxRadius', label: 'Bubble max radius', category: 'Layout', type: 'number', min: 12, max: 72, step: 1 },
    { key: 'bubble.strokeWidth', label: 'Bubble stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
    { key: 'bubble.opacity', label: 'Bubble opacity', category: 'Colors', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'zones.green.fillOpacity', label: 'Green zone opacity', category: 'Colors', type: 'number', min: 0, max: 0.4, step: 0.01 },
    { key: 'zones.amber.fillOpacity', label: 'Amber zone opacity', category: 'Colors', type: 'number', min: 0, max: 0.4, step: 0.01 },
    { key: 'zones.red.fillOpacity', label: 'Red zone opacity', category: 'Colors', type: 'number', min: 0, max: 0.4, step: 0.01 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 120, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.35, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.15, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.45;
    const stagger = (params.stagger as number) ?? 0.05;

    const cellVariants: Variants = {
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
          delay: 0.5 + i * 0.08,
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
          delay: 0.6 + i * 0.08,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    return { cellVariants, bubbleVariants, labelVariants };
  },
};
