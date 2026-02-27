"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

/* ─── Shared Spring Configs ─── */
export const springSnappy = { type: "spring" as const, stiffness: 300, damping: 28 };
export const springGentle = { type: "spring" as const, stiffness: 120, damping: 20 };

/* ─── Section Wrapper with InView ─── */
export function Section({
  children,
  className = "",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref as React.RefObject<Element>, { once: true, amount: 0.2 });

  return (
    <motion.section
      id={id}
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 48 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ ...springGentle, duration: 0.8 }}
    >
      {children}
    </motion.section>
  );
}

/* ─── Pillar Number Badge ─── */
export function PillarBadge({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-700 font-mono font-bold text-lg mb-6">
      {n}
    </span>
  );
}
