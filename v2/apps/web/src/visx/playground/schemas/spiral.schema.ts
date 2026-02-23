import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const spiralSchema: ChartSchema = {
  chartType: 'spiral',
  styleControls: [
    { key: 'spiral.colorLow', label: 'Low value color', category: 'Colors', type: 'color' },
    { key: 'spiral.colorHigh', label: 'High value color', category: 'Colors', type: 'color' },
    { key: 'spiral.strokeWidthMin', label: 'Min stroke width', category: 'Layout', type: 'number', min: 2, max: 20, step: 1 },
    { key: 'spiral.strokeWidthMax', label: 'Max stroke width', category: 'Layout', type: 'number', min: 4, max: 30, step: 1 },
    { key: 'backgroundSpiral.stroke', label: 'Background spiral color', category: 'Colors', type: 'color' },
    { key: 'backgroundSpiral.strokeOpacity', label: 'Background spiral opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'backgroundSpiral.strokeWidth', label: 'Background spiral width', category: 'Layout', type: 'number', min: 2, max: 20, step: 1 },
    { key: 'monthLabel.fill', label: 'Month label color', category: 'Colors', type: 'color' },
    { key: 'yearLabel.fill', label: 'Year label color', category: 'Colors', type: 'color' },
    { key: 'spoke.stroke', label: 'Spoke color', category: 'Colors', type: 'color' },
    { key: 'spoke.strokeOpacity', label: 'Spoke opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.5, max: 6, step: 0.1 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 2.5;

    const pathVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: {
        pathLength: 1,
        opacity: 1,
        transition: {
          pathLength: {
            duration,
            ease: [0.25, 0.1, 0.25, 1],
          },
          opacity: {
            duration: duration * 0.16,
            ease: 'easeOut',
          },
        },
      },
    };

    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: {
          delay: 2.0,
          duration: duration * 0.24,
          ease: 'easeOut',
        },
      },
    };

    return { pathVariants, labelVariants };
  },
};
