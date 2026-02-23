import type { ChartSchema } from '../playground.types';

export const radarSchema: ChartSchema = {
  chartType: 'radar',
  styleControls: [
    { key: 'series.A.stroke', label: 'Series A color', category: 'Colors', type: 'color' },
    { key: 'series.B.stroke', label: 'Series B color', category: 'Colors', type: 'color' },
    { key: 'ring.stroke', label: 'Ring color', category: 'Colors', type: 'color' },
    { key: 'fillOpacity', label: 'Fill opacity', category: 'Layout', type: 'number', min: 0, max: 0.5, step: 0.01 },
    { key: 'strokeWidth', label: 'Stroke width', category: 'Layout', type: 'number', min: 0.5, max: 5, step: 0.5 },
    { key: 'ring.strokeOpacity', label: 'Ring opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'axisLabel.fontSize', label: 'Label font size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'legend.fontSize', label: 'Legend font size', category: 'Legend', type: 'number', min: 8, max: 16, step: 1 },
  ],
  motionControls: [
    { key: 'motion.pathDuration', label: 'Draw duration', category: 'Animation', type: 'number', min: 0.3, max: 3, step: 0.1 },
    { key: 'motion.seriesStagger', label: 'Series stagger', category: 'Animation', type: 'number', min: 0, max: 1, step: 0.05 },
  ],
  buildVariants: () => ({}),
};
