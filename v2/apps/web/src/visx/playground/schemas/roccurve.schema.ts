import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const roccurveSchema: ChartSchema = {
  chartType: 'roccurve',
  styleControls: [
    { key: 'curveColor', label: 'Curve color', category: 'Colors', type: 'color' },
    { key: 'areaFill', label: 'Area fill color', category: 'Colors', type: 'color' },
    { key: 'diagonalColor', label: 'Diagonal color', category: 'Colors', type: 'color' },
    { key: 'aucLabelColor', label: 'AUC label color', category: 'Colors', type: 'color' },
    { key: 'curveWidth', label: 'Curve width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'areaOpacity', label: 'Area opacity', category: 'Layout', type: 'number', min: 0, max: 0.5, step: 0.01 },
    { key: 'diagonalWidth', label: 'Diagonal width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'aucLabelFontSize', label: 'AUC label font size', category: 'Layout', type: 'number', min: 8, max: 24, step: 1 },
    { key: 'aucValueFontSize', label: 'AUC value font size', category: 'Layout', type: 'number', min: 12, max: 40, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.5, max: 5, step: 0.1 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 2.0;
    const clipVariants: Variants = {
      hidden: { width: 0 },
      visible: { width: '100%' },
    };
    const aucTextVariants: Variants = {
      hidden: { opacity: 0, y: 8 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { delay: 1.8, duration, ease: 'easeOut' },
      },
    };
    const diagonalVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { delay: 0.3, duration, ease: 'easeOut' },
      },
    };
    return { clipVariants, aucTextVariants, diagonalVariants };
  },
};
