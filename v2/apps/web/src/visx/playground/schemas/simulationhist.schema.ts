import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const simulationhistSchema: ChartSchema = {
  chartType: 'simulationhist',
  styleControls: [
    { key: 'bar.fill', label: 'Bar fill color', category: 'Colors', type: 'color' },
    { key: 'bar.fillOpacity', label: 'Bar fill opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'bar.strokeWidth', label: 'Bar stroke width', category: 'Layout', type: 'number', min: 0, max: 2, step: 0.5 },
    { key: 'bar.borderRadius', label: 'Bar corner radius', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'confidenceBand.fill', label: 'Confidence band color', category: 'Colors', type: 'color' },
    { key: 'confidenceBand.opacity', label: 'Confidence band opacity', category: 'Layout', type: 'number', min: 0, max: 0.3, step: 0.01 },
    { key: 'p5Line.stroke', label: 'P5 line color', category: 'Colors', type: 'color' },
    { key: 'p5Line.strokeWidth', label: 'P5 line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'p50Line.stroke', label: 'P50 line color', category: 'Colors', type: 'color' },
    { key: 'p50Line.strokeWidth', label: 'P50 line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'p95Line.stroke', label: 'P95 line color', category: 'Colors', type: 'color' },
    { key: 'p95Line.strokeWidth', label: 'P95 line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'meanLine.stroke', label: 'Mean line color', category: 'Colors', type: 'color' },
    { key: 'meanLine.strokeWidth', label: 'Mean line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.15, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.03;

    const barVariants: Variants = {
      hidden: { scaleY: 0, opacity: 0 },
      visible: (i: number) => ({
        scaleY: 1,
        opacity: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const lineVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { delay: 0.8, duration, ease: 'easeOut' },
      },
    };

    const statsVariants: Variants = {
      hidden: { opacity: 0, x: 10 },
      visible: {
        opacity: 1,
        x: 0,
        transition: { delay: 1.2, duration, ease: 'easeOut' },
      },
    };

    const bandVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { delay: 0.6, duration, ease: 'easeOut' },
      },
    };

    return { barVariants, lineVariants, statsVariants, bandVariants };
  },
};
