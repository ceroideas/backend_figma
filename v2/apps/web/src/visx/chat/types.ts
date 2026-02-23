// Re-export shared recommendation types for backward compatibility
export type {
  DataShape,
  ComparisonIntent,
  DataPoint,
  RenderableChartType,
  ChartRecommendation,
} from '@core/types/recommendation';

export interface FlowDataPoint {
  source: string;
  target: string;
  value: number;
}

export interface RangeDataPoint {
  label: string;
  min: number;
  max: number;
}

export interface MatrixDataPoint {
  row: string;
  col: string;
  value: number;
}

export interface ParsedInput {
  shape: import('@core/types/recommendation').DataShape;
  intent: import('@core/types/recommendation').ComparisonIntent | null;
  data: import('@core/types/recommendation').DataPoint[];
  seriesCount: number;
  itemCount: number;
  hasNegatives: boolean;
  sumToHundred: boolean;
  hasTimeLabels: boolean;
  keywords: string[];
  /** Multi-series data keyed by series name */
  series?: Record<string, import('@core/types/recommendation').DataPoint[]>;
  /** Flow data for sankey/alluvial */
  flowData?: FlowDataPoint[];
  /** Range data for gantt/span */
  rangeData?: RangeDataPoint[];
  /** Matrix data for heatmap/correlation */
  matrixData?: MatrixDataPoint[];
}

export interface ScoredChart {
  chartId: string;
  score: number;
  reasoning: string;
  fitness: {
    intentMatch: number;
    shapeMatch: number;
    readability: number;
    simplicity: number;
  };
}

export interface Recommendation {
  /** Top pick chart ID from registry */
  chartId: string;
  /** Closest renderable type in DynamicChart */
  renderAs: import('@core/types/recommendation').RenderableChartType;
  title: string;
  reasoning: string;
  /** Top 3 scored alternatives */
  alternatives: ScoredChart[];
}
