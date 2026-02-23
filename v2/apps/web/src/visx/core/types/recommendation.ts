/** Data shape detected from user input */
export type DataShape =
  | 'categorical'       // Label-value pairs (Sales: 100, Marketing: 250)
  | 'timeseries'        // Time-indexed values (Jan: 10, Feb: 25)
  | 'proportions'       // Parts of whole with % (Chrome 65%, Firefox 20%)
  | 'distribution'      // Raw numeric values (10 20 30 40 50)
  | 'xy'                // Two numeric dimensions (x, y pairs)
  | 'multi-series'      // Multiple series over same axis
  | 'hierarchical'      // Parent-child (CEO > VP > Manager)
  | 'flow'              // Source-target pairs (A → B: 100)
  | 'matrix'            // Grid data (row, col, value)
  | 'range'             // Min-max pairs (Task: 3-7)
  | 'ranking';          // Ordered items with scores

/** User's analytical intent */
export type ComparisonIntent =
  | 'compare'           // Compare values across categories
  | 'trend'             // Show change over time
  | 'composition'       // Parts of a whole
  | 'distribution'      // Spread/shape of values
  | 'relationship'      // Correlation between variables
  | 'ranking'           // Order items by magnitude
  | 'flow'              // Movement between states
  | 'geospatial'        // Location-based data
  | 'progress'          // Track against goal/target
  | 'deviation';        // Variance from baseline

/** Chart types that DynamicChart can render inline */
export type RenderableChartType =
  | 'bar'
  | 'horizontalbar'
  | 'donut'
  | 'line'
  | 'area'
  | 'scatter'
  | 'histogram'
  | 'treemap'
  | 'radar'
  | 'waterfall'
  | 'lollipop'
  | 'slope';

export interface DataPoint {
  label: string;
  value: number;
}

/** Recommendation engine fitness metadata — embedded in .meta.ts files */
export interface ChartRecommendation {
  intents: ComparisonIntent[];
  shapes: DataShape[];
  minItems: number;
  maxItems: number;
  /** 1-5 complexity score (prefer simpler) */
  complexity: number;
  /** Closest renderable chart type for DynamicChart inline rendering */
  renderAs: RenderableChartType;
}
