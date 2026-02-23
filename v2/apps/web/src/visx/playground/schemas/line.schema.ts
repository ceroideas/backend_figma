import type { ChartSchema } from '../playground.types';

export const lineSchema: ChartSchema = {
  chartType: 'line',
  styleControls: [
    { key: 'series.revenue.color', label: 'Revenue color', category: 'Colors', type: 'color' },
    { key: 'series.costs.color', label: 'Costs color', category: 'Colors', type: 'color' },
    { key: 'series.profit.color', label: 'Profit color', category: 'Colors', type: 'color' },
    { key: 'grid.stroke', label: 'Grid color', category: 'Colors', type: 'color' },
    { key: 'strokeWidth', label: 'Line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'legend.fontSize', label: 'Legend font size', category: 'Legend', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'legend.dotSize', label: 'Legend dot size', category: 'Legend', type: 'number', min: 4, max: 16, step: 1 },
  ],
  motionControls: [
    { key: 'motion.pathDuration', label: 'Draw duration', category: 'Animation', type: 'number', min: 0.5, max: 5, step: 0.1 },
    { key: 'motion.seriesStagger', label: 'Series stagger', category: 'Animation', type: 'number', min: 0, max: 1, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.pathDuration as number) ?? 2;
    const stagger = (params.seriesStagger as number) ?? 0.15;
    return {
      pathTransition: (seriesIndex: number) => ({
        pathLength: { duration, ease: [0.25, 0.1, 0.25, 1], delay: seriesIndex * stagger },
        opacity: { duration: 0.2, delay: seriesIndex * stagger },
      }),
    };
  },
};
