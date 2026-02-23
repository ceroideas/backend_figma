import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const spanSchema: ChartSchema = {
  chartType: 'span',
  styleControls: [
    { key: 'span.barColor', label: 'Bar color', category: 'Colors', type: 'color' },
    { key: 'span.barOpacity', label: 'Bar opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'span.strokeColor', label: 'Stroke color', category: 'Colors', type: 'color' },
    { key: 'span.strokeWidth', label: 'Stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'span.avgDotColor', label: 'Avg dot color', category: 'Colors', type: 'color' },
    { key: 'span.avgDotRadius', label: 'Avg dot radius', category: 'Layout', type: 'number', min: 2, max: 12, step: 0.5 },
    { key: 'span.tickColor', label: 'Tick color', category: 'Colors', type: 'color' },
    { key: 'span.tickWidth', label: 'Tick width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'span.tickHeight', label: 'Tick height', category: 'Layout', type: 'number', min: 4, max: 24, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 120, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.08;

    const spanVariants: Variants = {
      hidden: { scaleX: 0, opacity: 0, transformOrigin: 'center' },
      visible: (i: number) => ({
        scaleX: 1,
        opacity: 1,
        transformOrigin: 'center',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const tickVariants: Variants = {
      hidden: { scaleY: 0, opacity: 0 },
      visible: (i: number) => ({
        scaleY: 1,
        opacity: 1,
        transition: { delay: i * stagger, duration: duration * 0.67, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: i * stagger + 0.35, duration: duration * 0.67, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    return { spanVariants, tickVariants, dotVariants };
  },
};
