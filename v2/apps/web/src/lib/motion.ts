import type { Transition, Variants } from "framer-motion";

/* ── Spring presets ── */
export const spring = {
  default: { type: "spring", stiffness: 200, damping: 24 } as Transition,
  snappy: { type: "spring", stiffness: 400, damping: 30 } as Transition,
  gentle: { type: "spring", stiffness: 120, damping: 20 } as Transition,
  bouncy: { type: "spring", stiffness: 300, damping: 15 } as Transition,
};

/* ── CSS transition helpers (for non-Framer contexts) ── */
export const cssTransition = {
  fast: "all 120ms cubic-bezier(0.22, 1, 0.36, 1)",
  normal: "all 200ms cubic-bezier(0.22, 1, 0.36, 1)",
  slow: "all 350ms cubic-bezier(0.22, 1, 0.36, 1)",
};

/* ── Variant presets ── */
export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: spring.default },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: spring.default },
};

export const fadeDown: Variants = {
  hidden: { opacity: 0, y: -12 },
  visible: { opacity: 1, y: 0, transition: spring.default },
};

export const scaleFade: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 25 },
  },
  exit: { opacity: 0, scale: 0.97, transition: { duration: 0.15 } },
};

export const slideLeft: Variants = {
  hidden: { x: "-100%" },
  visible: { x: 0, transition: spring.gentle },
  exit: { x: "-100%", transition: { duration: 0.2 } },
};

export const slideRight: Variants = {
  hidden: { x: 16, opacity: 0 },
  visible: { x: 0, opacity: 1, transition: spring.default },
};

/* ── Stagger orchestration ── */
export function staggerContainer(staggerDelay = 0.04): Variants {
  return {
    hidden: {},
    visible: {
      transition: { staggerChildren: staggerDelay, delayChildren: 0.05 },
    },
  };
}

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: spring.default },
};

export const tableRowStagger: Variants = {
  hidden: { opacity: 0, x: -4 },
  visible: { opacity: 1, x: 0, transition: spring.default },
};

/* ── Layout morph presets ── */
export const layoutSpring: Transition = {
  type: "spring",
  stiffness: 350,
  damping: 35,
  mass: 0.8,
};

export const cardDeselect: Variants = {
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { type: "spring", stiffness: 300, damping: 25 },
  },
  deselected: {
    opacity: 0.4,
    scale: 0.96,
    filter: "blur(1px)",
    transition: { duration: 0.25 },
  },
  exit: {
    opacity: 0,
    scale: 0.92,
    transition: { duration: 0.15 },
  },
};

export const detailCascade: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 28 },
  },
  exit: { opacity: 0, y: 10, transition: { duration: 0.12 } },
};

export function detailCascadeContainer(delay = 0.3): Variants {
  return {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.07, delayChildren: delay },
    },
    exit: {
      transition: { staggerChildren: 0.03, staggerDirection: -1 },
    },
  };
}

/* ── Micro-interactions ── */
export const breathingDot: Variants = {
  animate: {
    scale: [1, 1.3, 1],
    opacity: [0.7, 1, 0.7],
    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" },
  },
};
