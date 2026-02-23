import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const magicnumberSchema: ChartSchema = {
  chartType: 'magicnumber',
  styleControls: [
    { key: 'arrBar.fill', label: 'ARR bar color', category: 'Colors', type: 'color' },
    { key: 'magicLine.stroke', label: 'Magic number line color', category: 'Colors', type: 'color' },
    { key: 'goodLine.stroke', label: 'Good threshold color', category: 'Colors', type: 'color' },
    { key: 'excellentLine.stroke', label: 'Excellent threshold color', category: 'Colors', type: 'color' },
    { key: 'arrBar.opacity', label: 'ARR bar opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'arrBar.borderRadius', label: 'ARR bar corner radius', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'magicLine.strokeWidth', label: 'Magic line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'magicDot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 2, max: 10, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.06;
    const barVariants: Variants = {
      hidden: { scaleY: 0 },
      visible: (i: number) => ({
        scaleY: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    const lineVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: { pathLength: 1, opacity: 1 },
    };
    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: 1.8 + i * 0.05, duration, ease: 'easeOut' },
      }),
    };
    const annotationVariants: Variants = {
      hidden: { opacity: 0, y: 8 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { delay: 2.2, duration, ease: 'easeOut' },
      },
    };
    return { barVariants, lineVariants, dotVariants, annotationVariants };
  },
};
