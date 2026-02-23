import type { ChartSchema } from '../playground.types';
import type { Variants, Transition } from 'framer-motion';

export const barlineSchema: ChartSchema = {
  chartType: 'barline',
  styleControls: [
    { key: 'bar.opacity', label: 'Bar opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'bar.borderRadius', label: 'Bar corner radius', category: 'Layout', type: 'number', min: 0, max: 16, step: 1 },
    { key: 'line.strokeWidth', label: 'Line stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'dot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 1, max: 10, step: 0.5 },
    { key: 'dot.strokeWidth', label: 'Dot stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
    { key: 'legend.fontSize', label: 'Legend font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'legend.dotSize', label: 'Legend dot size', category: 'Layout', type: 'number', min: 4, max: 16, step: 1 },
    { key: 'legend.gap', label: 'Legend gap', category: 'Layout', type: 'number', min: 4, max: 48, step: 2 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 100, step: 4 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 100, step: 4 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.18, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.06;

    const barVariants: Variants = {
      hidden: { scaleY: 0, transformOrigin: 'bottom' },
      visible: (i: number) => ({
        scaleY: 1,
        transformOrigin: 'bottom',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const lineVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: { pathLength: 1, opacity: 1 },
    };

    const lineTransition: Transition = {
      pathLength: { duration: duration * 3, ease: [0.25, 0.1, 0.25, 1], delay: 0.7 },
      opacity: { duration: duration * 0.4, delay: 0.7 },
    };

    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: 2.0 + i * 0.05,
          duration: duration * 0.6,
          ease: 'easeOut',
        },
      }),
    };

    return { barVariants, lineVariants, lineTransition, dotVariants };
  },
};
