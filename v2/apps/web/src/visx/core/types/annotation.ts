export type AnnotationType = 'point' | 'line' | 'range' | 'callout' | 'shape';

export type PointMarkerShape = 'circle' | 'diamond' | 'cross' | 'triangle';
export type LineOrientation = 'horizontal' | 'vertical';
export type ShapeKind = 'rect' | 'circle';

/** Coordinate system determines how x/y values are resolved to pixels */
export type CoordSystem = 'cartesian' | 'polar' | 'matrix' | 'hierarchy' | 'pixel';

/** Base fields shared by all annotations */
export interface AnnotationBase {
  id: string;
  type: AnnotationType;
  label?: string;
  color?: string;
  visible?: boolean;
  editable?: boolean;
  opacity?: number;
  animate?: boolean;
  /** Coordinate system — defaults to chart's native system */
  coordSystem?: CoordSystem;
}

export interface PointAnnotation extends AnnotationBase {
  type: 'point';
  /** Data-space x value (Date ISO string for time, number for linear, string for band) */
  x: string | number;
  /** Data-space y value */
  y: number;
  marker?: PointMarkerShape;
  markerSize?: number;
  /** Connector line from marker to label */
  connector?: boolean;
  /** Label offset from marker [dx, dy] in pixels */
  labelOffset?: [number, number];
}

export interface LineAnnotation extends AnnotationBase {
  type: 'line';
  orientation: LineOrientation;
  /** Data-space value where the line is drawn */
  value: number | string;
  strokeWidth?: number;
  strokeDasharray?: string;
}

export interface RangeAnnotation extends AnnotationBase {
  type: 'range';
  orientation: LineOrientation;
  /** Data-space start value */
  from: number | string;
  /** Data-space end value */
  to: number | string;
}

export interface CalloutAnnotation extends AnnotationBase {
  type: 'callout';
  /** Data-space x target */
  x: string | number;
  /** Data-space y target */
  y: number;
  title?: string;
  subtitle?: string;
  /** Label offset from target [dx, dy] in pixels */
  labelOffset?: [number, number];
}

export interface ShapeAnnotation extends AnnotationBase {
  type: 'shape';
  shape: ShapeKind;
  /** Data-space x */
  x: string | number;
  /** Data-space y */
  y: number;
  /** Width in pixels */
  widthPx?: number;
  /** Height in pixels */
  heightPx?: number;
  /** Radius in pixels (for circle shape) */
  radiusPx?: number;
  strokeWidth?: number;
  strokeDasharray?: string;
  fill?: string;
  fillOpacity?: number;
}

export type Annotation =
  | PointAnnotation
  | LineAnnotation
  | RangeAnnotation
  | CalloutAnnotation
  | ShapeAnnotation;

/**
 * CoordinateResolver maps data-space values to pixel positions.
 * Each chart builds one from its scales and passes it to AnnotationLayer.
 */
export interface CoordinateResolver {
  /** Chart coordinate system */
  coordSystem: CoordSystem;
  /** Inner chart dimensions (excluding margins) */
  innerWidth: number;
  innerHeight: number;
  /** Resolve a data x value to pixel x within the chart group */
  resolveX: (value: string | number) => number | null;
  /** Resolve a data y value to pixel y within the chart group */
  resolveY: (value: number) => number | null;
  /** Reverse-resolve a pixel x to the nearest data x value */
  reverseX?: (px: number) => string | number | null;
  /** Reverse-resolve a pixel y to a data y value */
  reverseY?: (px: number) => number | null;
  /** For polar: center point */
  centerX?: number;
  centerY?: number;
  radius?: number;
}

export interface AnnotationLayerProps {
  annotations: Annotation[];
  resolver: CoordinateResolver;
  animate?: boolean;
  /** Whether editor mode is active — shows selection handles */
  editorActive?: boolean;
  selectedId?: string | null;
  onSelect?: (id: string | null, screenPos?: { x: number; y: number }) => void;
  onMove?: (id: string, x: string | number, y: number) => void;
}

export interface AnnotationEditorState {
  active: boolean;
  selectedId: string | null;
  creatingType: AnnotationType | null;
}
