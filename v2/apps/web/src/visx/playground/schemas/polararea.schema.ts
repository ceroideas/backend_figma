import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const polarareaSchema: ChartSchema = {
  chartType: 'polararea',
  styleControls: [
    { key: 'sectorStroke', label: 'Sector stroke', category: 'Colors', type: 'color' },
    { key: 'guidelineStroke', label: 'Guideline color', category: 'Colors', type: 'color' },
    { key: 'sectorStrokeWidth', label: 'Sector stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
    { key: 'sectorFillOpacity', label: 'Sector fill opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'guidelineStrokeWidth', label: 'Guideline stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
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
    const sectorVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };
    const guidelineVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: {
          delay: 0.2,
          duration: duration * 0.67,
          ease: [0.25, 0.1, 0.25, 1],
        },
      },
    };
    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: 0.4 + i * 0.08,
          duration: duration * 0.67,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };
    return { sectorVariants, guidelineVariants, labelVariants };
  },
};
