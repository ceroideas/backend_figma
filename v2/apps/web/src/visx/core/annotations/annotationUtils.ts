import type { Annotation, AnnotationType } from '@core/types/annotation';

let counter = 0;

export function generateAnnotationId(type: AnnotationType): string {
  counter += 1;
  return `ann-${type}-${Date.now()}-${counter}`;
}

export function isAnnotationVisible(annotation: Annotation): boolean {
  return annotation.visible !== false;
}
