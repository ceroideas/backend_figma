import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const radialbarSchema: ChartSchema = {
  chartType: 'radialbar',
  styleControls: [
    { key: 'arc.backgroundFill', label: 'Arc background color', category: 'Colors', type: 'color' },
    { key: 'guideline.stroke', label: 'Guideline color', category: 'Colors', type: 'color' },
    { key: 'highlightStroke', label: 'Highlight stroke color', category: 'Colors', type: 'color' },
    { key: 'innerRadius', label: 'Inner radius', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'arc.backgroundOpacity', label: 'Arc background opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'guideline.strokeOpacity', label: 'Guideline opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'guideline.strokeWidth', label: 'Guideline width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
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
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.08;
    const arcVariants: Variants = {
      hidden: (i: number) => ({
        opacity: 0,
        scale: 0,
      }),
      visible: (i: number) => ({
        opacity: 1,
        scale: 1,
        transition: {
          delay: i * stagger,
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
          delay: i * stagger + 0.3,
          duration: duration * 0.67,
          ease: 'easeOut',
        },
      }),
    };
    return { arcVariants, labelVariants };
  },
};
