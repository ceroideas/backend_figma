import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const rollingreturnsSchema: ChartSchema = {
  chartType: 'rollingreturns',
  styleControls: [
    { key: 'line1yr.stroke', label: '1-year line color', category: 'Colors', type: 'color' },
    { key: 'line3yr.stroke', label: '3-year line color', category: 'Colors', type: 'color' },
    { key: 'line5yr.stroke', label: '5-year line color', category: 'Colors', type: 'color' },
    { key: 'band.fill', label: 'Band fill color', category: 'Colors', type: 'color' },
    { key: 'zeroLine.stroke', label: 'Zero line color', category: 'Colors', type: 'color' },
    { key: 'line1yr.strokeWidth', label: '1-year line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'line3yr.strokeWidth', label: '3-year line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'line5yr.strokeWidth', label: '5-year line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'band.fillOpacity', label: 'Band opacity', category: 'Layout', type: 'number', min: 0, max: 0.3, step: 0.01 },
    { key: 'zeroLine.strokeWidth', label: 'Zero line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.5, max: 5, step: 0.1 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.8;
    const clipVariants: Variants = {
      hidden: { width: 0 },
      visible: { width: '100%' },
    };
    const bandVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: {
          delay: 0.6,
          duration,
          ease: 'easeOut',
        },
      },
    };
    return { clipVariants, bandVariants };
  },
};
