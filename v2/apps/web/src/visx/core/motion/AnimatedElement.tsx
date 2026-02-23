import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Variants, Transition } from 'framer-motion';
import { useChartInView } from './InViewContext';

/** SVG element types supported by AnimatedElement. */
type AnimatedElementType = 'rect' | 'circle' | 'path' | 'g' | 'line' | 'text' | 'ellipse' | 'polygon';

type SVGPropsFor<E extends AnimatedElementType> =
  E extends 'rect' ? React.SVGAttributes<SVGRectElement> :
  E extends 'circle' ? React.SVGAttributes<SVGCircleElement> :
  E extends 'path' ? React.SVGAttributes<SVGPathElement> :
  E extends 'g' ? React.SVGAttributes<SVGGElement> :
  E extends 'line' ? React.SVGAttributes<SVGLineElement> :
  E extends 'text' ? React.SVGAttributes<SVGTextElement> :
  E extends 'ellipse' ? React.SVGAttributes<SVGEllipseElement> :
  E extends 'polygon' ? React.SVGAttributes<SVGPolygonElement> :
  never;

type AnimatedElementProps<E extends AnimatedElementType> = {
  animate: boolean;
  element: E;
  variants?: Variants;
  custom?: unknown;
  transition?: Transition;
} & SVGPropsFor<E>;

/**
 * Wrapper that renders an SVG element as either a Framer Motion animated element
 * or a static element, based on the `animate` prop and `prefers-reduced-motion`.
 *
 * Uses `useChartInView()` context (provided by ChartShell's InViewProvider)
 * to trigger animations when the chart's HTML container enters the viewport.
 * This avoids relying on IntersectionObserver for SVG elements, which fails
 * in Safari.
 *
 * @example
 * ```tsx
 * <AnimatedElement animate={animate} element="rect" variants={barVariants} custom={i}
 *   x={0} y={0} width={100} height={200} fill="blue"
 * />
 * ```
 */
function AnimatedElementInner<E extends AnimatedElementType>({
  animate,
  element,
  variants,
  custom,
  transition,
  ...svgProps
}: AnimatedElementProps<E>) {
  const prefersReducedMotion = useReducedMotion();
  const inView = useChartInView();

  if (animate && !prefersReducedMotion) {
    const MotionComponent = motion[element] as React.ComponentType<
      React.SVGAttributes<SVGElement> & { variants?: Variants; initial?: string; animate?: string; custom?: unknown; transition?: Transition }
    >;
    return (
      <MotionComponent
        variants={variants}
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        custom={custom}
        transition={transition}
        {...svgProps}
      />
    );
  }

  const StaticElement = element as React.ElementType;
  return <StaticElement {...svgProps} />;
}

export const AnimatedElement = React.memo(AnimatedElementInner) as typeof AnimatedElementInner;
