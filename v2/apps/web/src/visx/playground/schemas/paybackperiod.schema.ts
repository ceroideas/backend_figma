import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const paybackperiodSchema: ChartSchema = {
  chartType: 'paybackperiod',
  styleControls: [
    { key: 'negativeArea.fill', label: 'Negative area color', category: 'Colors', type: 'color' },
    { key: 'positiveArea.fill', label: 'Positive area color', category: 'Colors', type: 'color' },
    { key: 'line.stroke', label: 'Line color', category: 'Colors', type: 'color' },
    { key: 'paybackMarker.stroke', label: 'Payback marker color', category: 'Colors', type: 'color' },
    { key: 'negativeArea.opacity', label: 'Negative area opacity', category: 'Layout', type: 'number', min: 0.05, max: 0.5, step: 0.05 },
    { key: 'positiveArea.opacity', label: 'Positive area opacity', category: 'Layout', type: 'number', min: 0.05, max: 0.5, step: 0.05 },
    { key: 'line.strokeWidth', label: 'Line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'paybackMarker.strokeWidth', label: 'Marker stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'paybackMarker.dotRadius', label: 'Marker dot radius', category: 'Layout', type: 'number', min: 2, max: 12, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 5, step: 0.1 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.8;
    const clipVariants: Variants = {
      hidden: { width: 0 },
      visible: { width: '100%' },
    };
    const paybackLineVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { delay: 1.4, duration, ease: 'easeOut' },
      },
    };
    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: {
        scale: 1,
        opacity: 1,
        transition: { delay: 1.5, duration, ease: [0.25, 0.1, 0.25, 1] },
      },
    };
    const annotationVariants: Variants = {
      hidden: { opacity: 0, y: 6 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { delay: 1.7, duration, ease: 'easeOut' },
      },
    };
    return { clipVariants, paybackLineVariants, dotVariants, annotationVariants };
  },
};
