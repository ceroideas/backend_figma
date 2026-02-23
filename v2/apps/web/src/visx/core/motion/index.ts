// Motion module — centralized animation utilities for charts

// Factories
export {
  createStaggerScale,
  createClipReveal,
  createPathDraw,
  createDotScatter,
  createCellFade,
  createCompoundScale,
  createCenterText,
  createSecondaryDots,
  createBandFade,
} from './factories';
export type {
  MotionParams,
  StaggerScaleParams,
  ClipRevealParams,
  PathDrawParams,
  DotScatterParams,
  CompoundScaleParams,
} from './factories';

// AnimatedElement
export { AnimatedElement } from './AnimatedElement';

// InView context (Safari SVG IntersectionObserver workaround)
export { InViewProvider, useChartInView } from './InViewContext';

// Metadata
export { MOTION_FACTORY_META } from './meta';
export type { MotionFactoryMeta, MotionFactoryParam } from './meta';

// Types
export type { VariantFactory, AnimatedElementProps, Easing } from './types';
