export interface ChartDimensions {
  width: number;
  height: number;
}

export interface ChartMargin {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface ChartProps extends ChartDimensions {
  animate?: boolean;
  annotations?: import('./annotation').Annotation[];
  editorActive?: boolean;
  selectedAnnotationId?: string | null;
  onAnnotationSelect?: (id: string | null, screenPos?: { x: number; y: number }) => void;
  onAnnotationMove?: (id: string, x: string | number, y: number) => void;
  /** Playground style overrides — deep-merged onto default styles when provided */
  styleOverrides?: Record<string, unknown>;
  /** Playground motion overrides — deep-merged onto default motion config when provided */
  motionOverrides?: Record<string, unknown>;
  /** External data from chat or API — overrides default dataset when provided.
   *  Accepts ExportRow[] (universal) or legacy DataPoint[] (simple label/value). */
  externalData?: ExportRow[] | import('./recommendation').DataPoint[];
}

export interface ExportRow {
  [key: string]: string | number;
}

export interface ChartRef {
  svgRef: React.RefObject<SVGSVGElement | null>;
  getData: () => ExportRow[];
  title: string;
}

/** Bag of key-value context passed to AI integrations */
export interface AIContext {
  [key: string]: unknown;
}

/** Auto-discovered from .meta.ts files — no manual maintenance needed */
export type ChartType = string;
