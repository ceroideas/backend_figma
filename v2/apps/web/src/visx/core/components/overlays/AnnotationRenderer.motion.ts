import type { Variants, Transition } from 'framer-motion';

export const annotationDelay = 1.0;

export const pointVariants: Variants = {
  hidden: { scale: 0, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { delay: annotationDelay, duration: 0.4, ease: [0.34, 1.56, 0.64, 1] },
  },
};

export const lineDrawVariants: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: { delay: annotationDelay, duration: 0.6, ease: 'easeOut' },
  },
};

export const rangeFadeVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { delay: annotationDelay, duration: 0.5 },
  },
};

export const calloutVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { delay: annotationDelay + 0.2, duration: 0.4, ease: 'easeOut' },
  },
};

export const shapeFadeVariants: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { delay: annotationDelay, duration: 0.4 },
  },
};

export const editorTransition: Transition = {
  duration: 0.2,
};
