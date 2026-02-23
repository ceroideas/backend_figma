import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const kanomodelSchema: ChartSchema = {
  chartType: 'kanomodel',
  styleControls: [
    { key: 'strokeWidth', label: 'Curve stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'crosshair.strokeWidth', label: 'Crosshair stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'axisLabel.fontSize', label: 'Axis label font size', category: 'Layout', type: 'number', min: 8, max: 20, step: 1 },
    { key: 'curveLabel.fontSize', label: 'Curve label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'quadrantLabel.fontSize', label: 'Quadrant label font size', category: 'Layout', type: 'number', min: 7, max: 16, step: 1 },
    { key: 'quadrantLabel.opacity', label: 'Quadrant label opacity', category: 'Colors', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 120, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 120, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 6, step: 0.1 },
    { key: 'motion.stagger', label: 'Curve stagger delay', category: 'Animation', type: 'number', min: 0, max: 1.2, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 2;
    const stagger = (params.stagger as number) ?? 0.4;

    const pathVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: {
        pathLength: 1,
        opacity: 1,
      },
    };

    const crosshairVariants: Variants = {
      hidden: { scaleX: 0, scaleY: 0, opacity: 0 },
      visible: {
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
        transition: {
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      },
    };

    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: 1.6 + i * stagger,
          duration,
          ease: 'easeOut',
        },
      }),
    };

    return { pathVariants, crosshairVariants, labelVariants };
  },
};
