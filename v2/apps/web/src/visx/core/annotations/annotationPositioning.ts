import type { CoordinateResolver, Annotation, PointAnnotation, LineAnnotation, RangeAnnotation, CalloutAnnotation, ShapeAnnotation } from '@core/types/annotation';

export interface ResolvedPoint {
  x: number;
  y: number;
}

/** Resolve a pixel-mode coordinate (0-1 fraction of inner dimensions) */
function resolvePixelX(v: string | number, innerWidth: number): number | null {
  return typeof v === 'number' ? v * innerWidth : null;
}

function resolvePixelY(v: number, innerHeight: number): number | null {
  return v * innerHeight;
}

export function resolveAnnotationPosition(
  annotation: Annotation,
  resolver: CoordinateResolver,
): ResolvedPoint | null {
  if (annotation.type === 'point' || annotation.type === 'callout') {
    const a = annotation as PointAnnotation | CalloutAnnotation;

    if (a.coordSystem === 'pixel') {
      const x = resolvePixelX(a.x, resolver.innerWidth);
      const y = resolvePixelY(a.y, resolver.innerHeight);
      if (x == null || y == null) return null;
      return { x, y };
    }

    const x = resolver.resolveX(a.x);
    const y = resolver.resolveY(a.y);
    if (x == null || y == null) return null;
    return { x, y };
  }
  return null;
}

export function resolveLinePosition(
  annotation: LineAnnotation,
  resolver: CoordinateResolver,
): { x1: number; y1: number; x2: number; y2: number } | null {
  if (annotation.coordSystem === 'pixel') {
    if (annotation.orientation === 'horizontal') {
      const y = (annotation.value as number) * resolver.innerHeight;
      return { x1: 0, y1: y, x2: resolver.innerWidth, y2: y };
    } else {
      const x = (annotation.value as number) * resolver.innerWidth;
      return { x1: x, y1: 0, x2: x, y2: resolver.innerHeight };
    }
  }

  if (annotation.orientation === 'horizontal') {
    const y = resolver.resolveY(annotation.value as number);
    if (y == null) return null;
    return { x1: 0, y1: y, x2: resolver.innerWidth, y2: y };
  } else {
    const x = resolver.resolveX(annotation.value);
    if (x == null) return null;
    return { x1: x, y1: 0, x2: x, y2: resolver.innerHeight };
  }
}

export function resolveRangePosition(
  annotation: RangeAnnotation,
  resolver: CoordinateResolver,
): { x: number; y: number; width: number; height: number } | null {
  if (annotation.coordSystem === 'pixel') {
    if (annotation.orientation === 'horizontal') {
      const y1 = (annotation.from as number) * resolver.innerHeight;
      const y2 = (annotation.to as number) * resolver.innerHeight;
      const top = Math.min(y1, y2);
      const bottom = Math.max(y1, y2);
      return { x: 0, y: top, width: resolver.innerWidth, height: bottom - top };
    } else {
      const x1 = (annotation.from as number) * resolver.innerWidth;
      const x2 = (annotation.to as number) * resolver.innerWidth;
      const left = Math.min(x1, x2);
      const right = Math.max(x1, x2);
      return { x: left, y: 0, width: right - left, height: resolver.innerHeight };
    }
  }

  if (annotation.orientation === 'horizontal') {
    const y1 = resolver.resolveY(annotation.from as number);
    const y2 = resolver.resolveY(annotation.to as number);
    if (y1 == null || y2 == null) return null;
    const top = Math.min(y1, y2);
    const bottom = Math.max(y1, y2);
    return { x: 0, y: top, width: resolver.innerWidth, height: bottom - top };
  } else {
    const x1 = resolver.resolveX(annotation.from);
    const x2 = resolver.resolveX(annotation.to);
    if (x1 == null || x2 == null) return null;
    const left = Math.min(x1, x2);
    const right = Math.max(x1, x2);
    return { x: left, y: 0, width: right - left, height: resolver.innerHeight };
  }
}

export function resolveShapePosition(
  annotation: ShapeAnnotation,
  resolver: CoordinateResolver,
): ResolvedPoint | null {
  if (annotation.coordSystem === 'pixel') {
    const x = resolvePixelX(annotation.x, resolver.innerWidth);
    const y = resolvePixelY(annotation.y, resolver.innerHeight);
    if (x == null || y == null) return null;
    return { x, y };
  }

  const x = resolver.resolveX(annotation.x);
  const y = resolver.resolveY(annotation.y);
  if (x == null || y == null) return null;
  return { x, y };
}
