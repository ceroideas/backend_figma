import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const capitalstructureSchema: ChartSchema = {
  chartType: 'capitalstructure',
  styleControls: [
    { key: 'series.seniorDebt', label: 'Senior debt color', category: 'Colors', type: 'color' },
    { key: 'series.subDebt', label: 'Sub debt color', category: 'Colors', type: 'color' },
    { key: 'series.preferredEquity', label: 'Preferred equity color', category: 'Colors', type: 'color' },
    { key: 'series.commonEquity', label: 'Common equity color', category: 'Colors', type: 'color' },
    { key: 'ratioLine.stroke', label: 'Ratio line color', category: 'Colors', type: 'color' },
    { key: 'ratioDot.fill', label: 'Ratio dot color', category: 'Colors', type: 'color' },
    { key: 'bar.borderRadius', label: 'Bar corner radius', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'bar.opacity', label: 'Bar opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'ratioLine.strokeWidth', label: 'Ratio line width', category: 'Layout', type: 'number', min: 1, max: 6, step: 0.5 },
    { key: 'ratioDot.radius', label: 'Ratio dot radius', category: 'Layout', type: 'number', min: 2, max: 10, step: 1 },
    { key: 'ratioDot.strokeWidth', label: 'Ratio dot stroke width', category: 'Layout', type: 'number', min: 1, max: 4, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.18, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.06;
    const ease: [number, number, number, number] = [0.25, 0.1, 0.25, 1];
    const stackBarVariants: Variants = {
      hidden: { scaleY: 0, transformOrigin: 'bottom' },
      visible: (i: number) => ({
        scaleY: 1,
        transformOrigin: 'bottom',
        transition: { delay: i * stagger, duration, ease },
      }),
    };
    const lineVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: {
        pathLength: 1,
        opacity: 1,
        transition: { delay: 0.6, duration, ease: 'easeInOut' },
      },
    };
    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: 0.8 + i * 0.08, duration, ease: 'easeOut' },
      }),
    };
    return { stackBarVariants, lineVariants, dotVariants };
  },
};
