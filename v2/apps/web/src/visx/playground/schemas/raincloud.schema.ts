import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const raincloudSchema: ChartSchema = {
  chartType: 'raincloud',
  styleControls: [
    { key: 'density.opacity', label: 'Density fill opacity', category: 'Layout', type: 'number', min: 0.05, max: 1, step: 0.05 },
    { key: 'density.strokeWidth', label: 'Density stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'box.height', label: 'Box height', category: 'Layout', type: 'number', min: 2, max: 24, step: 1 },
    { key: 'box.strokeWidth', label: 'Box stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'box.medianStrokeWidth', label: 'Median stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'strip.radius', label: 'Strip dot radius', category: 'Layout', type: 'number', min: 1, max: 8, step: 0.5 },
    { key: 'strip.opacity', label: 'Strip dot opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Group stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.5, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.2;
    const densityVariants: Variants = {
      hidden: { opacity: 0, scaleY: 0, transformOrigin: 'bottom' },
      visible: (i: number) => ({
        opacity: 1,
        scaleY: 1,
        transformOrigin: 'bottom',
        transition: {
          delay: i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };
    const boxVariants: Variants = {
      hidden: { opacity: 0, scaleX: 0 },
      visible: (i: number) => ({
        opacity: 1,
        scaleX: 1,
        transition: {
          delay: i * stagger + 0.3,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };
    const stripDotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: i * stagger + 0.5,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };
    return { densityVariants, boxVariants, stripDotVariants };
  },
};
