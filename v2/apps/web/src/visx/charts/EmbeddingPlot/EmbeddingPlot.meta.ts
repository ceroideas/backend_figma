import type { ChartMeta } from '@core/types';
import { toExportRows } from './EmbeddingPlot.data';

export const meta: ChartMeta = {
  id: 'embeddingplot',
  category: 'scatter-plot',
  comparison: ['correlation'],
  title: 'Embedding Space',
  subtitle: '2D projection of high-dimensional embeddings colored by cluster',
  componentName: 'EmbeddingPlot',
  getData: toExportRows,
  order: 181,
  reviewed: false,
  tamboDescription: '2D scatter plot visualization of t-SNE/UMAP embeddings colored by cluster with zoom and nearest-point tooltip',
  recommendation: {
    intents: ['relationship', 'distribution'],
    shapes: ['xy'],
    minItems: 20,
    maxItems: 5000,
    complexity: 2,
    renderAs: 'scatter',
  },
};
