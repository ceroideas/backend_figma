import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const scurveSchema: ChartSchema = {
  chartType: 'scurve',
  styleControls: [
    { key: 'curve.stroke', label: 'Curve color', category: 'Colors', type: 'color' },
    { key: 'phaseLine.stroke', label: 'Phase line color', category: 'Colors', type: 'color' },
    { key: 'dot.fill', label: 'Dot color', category: 'Colors', type: 'color' },
    { key: 'curve.strokeWidth', label: 'Curve width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'phaseFill.opacity', label: 'Phase fill opacity', category: 'Layout', type: 'number', min: 0, max: 0.3, step: 0.01 },
    { key: 'phaseLine.strokeWidth', label: 'Phase line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'phaseLine.opacity', label: 'Phase line opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'dot.r', label: 'Dot radius', category: 'Layout', type: 'number', min: 1, max: 8, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.5, max: 5, step: 0.1 },
    { key: 'motion.stagger', label: 'Phase stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.5, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.8;
    const stagger = (params.stagger as number) ?? 0.15;
    const curveVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: {
        pathLength: 1,
        opacity: 1,
        transition: {
          pathLength: { duration, ease: [0.25, 0.1, 0.25, 1] },
          opacity: { duration, ease: 'easeOut' },
        },
      },
    };
    const phaseZoneVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: 0.3 + i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };
    const phaseLabelVariants: Variants = {
      hidden: { opacity: 0, y: -6 },
      visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: {
          delay: 0.6 + i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };
    const phaseLineVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: 0.4 + i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };
    return { curveVariants, phaseZoneVariants, phaseLabelVariants, phaseLineVariants };
  },
};
