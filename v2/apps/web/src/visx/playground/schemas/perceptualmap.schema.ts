import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const perceptualmapSchema: ChartSchema = {
  chartType: 'perceptualmap',
  styleControls: [
    { key: 'dot.fill', label: 'Dot color', category: 'Colors', type: 'color' },
    { key: 'dot.stroke', label: 'Dot stroke color', category: 'Colors', type: 'color' },
    { key: 'crosshair.stroke', label: 'Crosshair color', category: 'Colors', type: 'color' },
    { key: 'dot.r', label: 'Dot radius', category: 'Layout', type: 'number', min: 3, max: 16, step: 1 },
    { key: 'dot.strokeWidth', label: 'Dot stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'dot.hoverStrokeWidth', label: 'Hover stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'crosshair.strokeWidth', label: 'Crosshair width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'brandLabel.offsetX', label: 'Label offset X', category: 'Layout', type: 'number', min: 4, max: 24, step: 1 },
    { key: 'brandLabel.offsetY', label: 'Label offset Y', category: 'Layout', type: 'number', min: 0, max: 16, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.0;
    const stagger = (params.stagger as number) ?? 0.07;
    const crosshairVariants: Variants = {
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
    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: 0.8 + i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: 1.0 + i * stagger, duration, ease: 'easeOut' },
      }),
    };
    const endpointLabelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { delay: 0.7, duration, ease: 'easeOut' },
      },
    };
    return { crosshairVariants, dotVariants, labelVariants, endpointLabelVariants };
  },
};
