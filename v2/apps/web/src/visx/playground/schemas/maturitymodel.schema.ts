import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const maturitymodelSchema: ChartSchema = {
  chartType: 'maturitymodel',
  styleControls: [
    { key: 'current.stroke', label: 'Current series color', category: 'Colors', type: 'color' },
    { key: 'target.stroke', label: 'Target series color', category: 'Colors', type: 'color' },
    { key: 'current.strokeWidth', label: 'Current stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'target.strokeWidth', label: 'Target stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'current.fillOpacity', label: 'Fill opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'dot.r', label: 'Dot radius', category: 'Layout', type: 'number', min: 1, max: 10, step: 1 },
    { key: 'dot.strokeWidth', label: 'Dot stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.8;
    const stagger = (params.stagger as number) ?? 0.08;
    const currentFillVariants: Variants = {
      hidden: { opacity: 0, scale: 0 },
      visible: {
        opacity: 1,
        scale: 1,
        transition: { duration, ease: [0.25, 0.1, 0.25, 1] },
      },
    };
    const currentStrokeVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: {
        pathLength: 1,
        opacity: 1,
        transition: {
          pathLength: { duration, ease: [0.25, 0.1, 0.25, 1] },
          opacity: { duration, ease: 'easeOut' },
        },
      },
    };
    const targetStrokeVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: {
        pathLength: 1,
        opacity: 1,
        transition: {
          delay: 0.8,
          pathLength: { duration, ease: [0.25, 0.1, 0.25, 1] },
          opacity: { duration, ease: 'easeOut' },
        },
      },
    };
    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: 0.3 + i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: 0.5 + i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    return { currentFillVariants, currentStrokeVariants, targetStrokeVariants, dotVariants, labelVariants };
  },
};
