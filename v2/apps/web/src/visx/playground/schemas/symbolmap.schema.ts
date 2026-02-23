import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const symbolmapSchema: ChartSchema = {
  chartType: 'symbolmap',
  styleControls: [
    { key: 'bubble.fill', label: 'Bubble fill color', category: 'Colors', type: 'color' },
    { key: 'bubble.stroke', label: 'Bubble stroke color', category: 'Colors', type: 'color' },
    { key: 'background.fill', label: 'Background fill', category: 'Colors', type: 'color' },
    { key: 'background.stroke', label: 'Background stroke', category: 'Colors', type: 'color' },
    { key: 'referenceLines.stroke', label: 'Reference line color', category: 'Colors', type: 'color' },
    { key: 'bubble.opacity', label: 'Bubble opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'bubble.strokeWidth', label: 'Bubble stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'bubble.minRadius', label: 'Min bubble radius', category: 'Layout', type: 'number', min: 1, max: 12, step: 1 },
    { key: 'bubble.maxRadius', label: 'Max bubble radius', category: 'Layout', type: 'number', min: 8, max: 60, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.2, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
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
