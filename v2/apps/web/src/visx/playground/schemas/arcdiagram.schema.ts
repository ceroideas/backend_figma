import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const arcdiagramSchema: ChartSchema = {
  chartType: 'arcdiagram',
  styleControls: [
    { key: 'arc.strokeOpacity', label: 'Arc opacity', category: 'Colors', type: 'number', min: 0.05, max: 1, step: 0.05 },
    { key: 'arc.strokeOpacityHover', label: 'Arc hover opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'arc.minStrokeWidth', label: 'Arc min stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'arc.maxStrokeWidth', label: 'Arc max stroke width', category: 'Layout', type: 'number', min: 1, max: 8, step: 0.5 },
    { key: 'node.radius', label: 'Node radius', category: 'Layout', type: 'number', min: 2, max: 16, step: 1 },
    { key: 'node.strokeWidth', label: 'Node stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 7, max: 14, step: 1 },
    { key: 'label.rotation', label: 'Label rotation', category: 'Layout', type: 'number', min: -90, max: 0, step: 5 },
    { key: 'baseline.strokeWidth', label: 'Baseline stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 100, step: 4 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2.4, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.15, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.8;
    const stagger = (params.stagger as number) ?? 0.05;

    const arcVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: (i: number) => ({
        pathLength: 1,
        opacity: 1,
        transition: {
          pathLength: {
            delay: i * stagger,
            duration,
            ease: [0.25, 0.1, 0.25, 1],
          },
          opacity: {
            delay: i * stagger,
            duration: duration * 0.37,
            ease: 'easeOut',
          },
        },
      }),
    };

    const nodeVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: stagger * 20 + i * 0.03,
          duration: duration * 0.5,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    return { arcVariants, nodeVariants };
  },
};
