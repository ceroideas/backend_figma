import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const coxcombSchema: ChartSchema = {
  chartType: 'coxcomb',
  styleControls: [
    { key: 'wedgeStroke', label: 'Wedge stroke color', category: 'Colors', type: 'color' },
    { key: 'label.fill', label: 'Label color', category: 'Colors', type: 'color' },
    { key: 'wedgeOpacity', label: 'Wedge opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'wedgeStrokeWidth', label: 'Wedge stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 7, max: 16, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 60, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 60, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 60, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 60, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.21, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.07;
    const ease: [number, number, number, number] = [0.25, 0.1, 0.25, 1];
    const wedgeVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease,
        },
      }),
    };
    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: i * stagger + 0.3,
          duration,
        },
      }),
    };
    return { wedgeVariants, labelVariants };
  },
};
