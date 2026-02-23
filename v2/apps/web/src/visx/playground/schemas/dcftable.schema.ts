import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const dcftableSchema: ChartSchema = {
  chartType: 'dcftable',
  styleControls: [
    { key: 'baseCaseBorder.stroke', label: 'Base case border color', category: 'Colors', type: 'color' },
    { key: 'headerLabel.fill', label: 'Header label color', category: 'Colors', type: 'color' },
    { key: 'axisTitle.fill', label: 'Axis title color', category: 'Colors', type: 'color' },
    { key: 'cellRadius', label: 'Cell corner radius', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'cellPadding', label: 'Cell padding', category: 'Layout', type: 'number', min: 0, max: 10, step: 1 },
    { key: 'baseCaseBorder.strokeWidth', label: 'Base case border width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'cellValue.fontSize', label: 'Cell value font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'headerLabel.fontSize', label: 'Header label font size', category: 'Layout', type: 'number', min: 7, max: 16, step: 1 },
    { key: 'axisTitle.fontSize', label: 'Axis title font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 120, step: 4 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.2, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.09, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.03;
    const ease: [number, number, number, number] = [0.25, 0.1, 0.25, 1];
    const cellVariants: Variants = {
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
    const textVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: i * stagger + 0.2,
          duration,
          ease: 'easeOut',
        },
      }),
    };
    return { cellVariants, textVariants };
  },
};
