import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const chordSchema: ChartSchema = {
  chartType: 'chord',
  styleControls: [
    { key: 'arc.stroke', label: 'Arc stroke color', category: 'Colors', type: 'color' },
    { key: 'label.fill', label: 'Label color', category: 'Colors', type: 'color' },
    { key: 'ribbon.opacityDefault', label: 'Ribbon default opacity', category: 'Layout', type: 'number', min: 0.05, max: 1, step: 0.05 },
    { key: 'ribbon.opacityHover', label: 'Ribbon hover opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'ribbon.opacityFaded', label: 'Ribbon faded opacity', category: 'Layout', type: 'number', min: 0, max: 0.5, step: 0.05 },
    { key: 'arc.width', label: 'Arc width', category: 'Layout', type: 'number', min: 6, max: 40, step: 1 },
    { key: 'arc.strokeWidth', label: 'Arc stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 7, max: 16, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2.4, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.8;
    const stagger = (params.stagger as number) ?? 0.1;
    const ease: [number, number, number, number] = [0.25, 0.1, 0.25, 1];
    const arcVariants: Variants = {
      hidden: { opacity: 0, scale: 0.8 },
      visible: (i: number) => ({
        opacity: 1,
        scale: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease,
        },
      }),
    };
    const ribbonVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: 0.8 + i * 0.05,
          duration: duration * 0.63,
          ease: 'easeOut',
        },
      }),
    };
    return { arcVariants, ribbonVariants };
  },
};
