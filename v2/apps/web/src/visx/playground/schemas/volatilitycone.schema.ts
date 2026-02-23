import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const volatilityconeSchema: ChartSchema = {
  chartType: 'volatilitycone',
  styleControls: [
    { key: 'bandOuter.fill', label: 'Outer band color', category: 'Colors', type: 'color' },
    { key: 'bandInner.fill', label: 'Inner band color', category: 'Colors', type: 'color' },
    { key: 'lineP50.stroke', label: 'Median line color', category: 'Colors', type: 'color' },
    { key: 'currentDot.fill', label: 'Current dot color', category: 'Colors', type: 'color' },
    { key: 'bandOuter.fillOpacity', label: 'Outer band opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.01 },
    { key: 'bandInner.fillOpacity', label: 'Inner band opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.01 },
    { key: 'lineP50.strokeWidth', label: 'Median stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'lineP25.strokeWidth', label: 'P25/P75 stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'lineP10.strokeWidth', label: 'P10/P90 stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'currentDot.r', label: 'Current dot radius', category: 'Layout', type: 'number', min: 2, max: 12, step: 1 },
    { key: 'currentDot.strokeWidth', label: 'Current dot stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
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
    const duration = (params.duration as number) ?? 0.8;
    const stagger = (params.stagger as number) ?? 0.08;

    const bandVariants: Variants = {
      hidden: { opacity: 0, scaleY: 0 },
      visible: (delay: number) => ({
        opacity: 1,
        scaleY: 1,
        transition: { delay, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const lineVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: (delay: number) => ({
        pathLength: 1,
        opacity: 1,
        transition: { delay, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: 1.0 + i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    return { bandVariants, lineVariants, dotVariants };
  },
};
