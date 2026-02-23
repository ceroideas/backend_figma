import type { Variants, Transition } from 'framer-motion';
import type { Easing } from 'motion-utils';

/** Common motion override params accepted by all factories */
export interface MotionParams {
  duration?: number;
  stagger?: number;
  ease?: Easing;
  delay?: number;
  [key: string]: unknown;
}

/** A factory function that produces Variants from override params */
export type VariantFactory<P extends MotionParams = MotionParams> = (params?: P) => Variants;

/** Props for the AnimatedElement component */
export interface AnimatedElementProps {
  animate: boolean;
  element: 'rect' | 'circle' | 'path' | 'g' | 'line' | 'text' | 'ellipse' | 'polygon';
  variants?: Variants;
  custom?: unknown;
  transition?: Transition;
}

export type { Easing };
