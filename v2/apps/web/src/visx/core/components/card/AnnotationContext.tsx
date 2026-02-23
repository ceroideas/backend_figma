import { createContext, useContext } from 'react';
import type { Annotation, AnnotationType } from '../../types/annotation';

interface AnnotationContextValue {
  /** The annotation type currently being created (null = not creating) */
  creatingType: AnnotationType | null;
  /** Callback when a new annotation is created via click-to-place */
  onCreate: (annotation: Annotation) => void;
}

const AnnotationContext = createContext<AnnotationContextValue | null>(null);

export const AnnotationProvider = AnnotationContext.Provider;

export function useAnnotationCreation(): AnnotationContextValue | null {
  return useContext(AnnotationContext);
}
