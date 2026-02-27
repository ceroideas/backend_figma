"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  type Transition,
  type TargetAndTransition,
} from "framer-motion";
import { cn } from "@/lib/utils";

interface TextRotateProps {
  texts: string[];
  rotationInterval?: number;
  initial?: TargetAndTransition;
  animate?: TargetAndTransition;
  exit?: TargetAndTransition;
  animatePresenceMode?: "wait" | "popLayout" | "sync";
  animatePresenceInitial?: boolean;
  staggerDuration?: number;
  staggerFrom?: "first" | "last" | "center" | "random" | number;
  transition?: Transition;
  loop?: boolean;
  auto?: boolean;
  splitBy?: "word" | "character" | "line" | string;
  onNext?: (index: number) => void;
  mainClassName?: string;
  splitLevelClassName?: string;
  elementLevelClassName?: string;
}

function splitText(text: string, splitBy: string): string[] {
  if (splitBy === "word") return text.split(/(\s+)/);
  if (splitBy === "line") return text.split("\n");
  if (splitBy === "character") {
    if (typeof Intl !== "undefined" && Intl.Segmenter) {
      return Array.from(new Intl.Segmenter().segment(text)).map(
        (s) => s.segment
      );
    }
    return text.split("");
  }
  return text.split(splitBy);
}

function getStaggerDelay(
  index: number,
  total: number,
  staggerFrom: TextRotateProps["staggerFrom"],
  staggerDuration: number
): number {
  if (staggerFrom === "first") return index * staggerDuration;
  if (staggerFrom === "last") return (total - 1 - index) * staggerDuration;
  if (staggerFrom === "center") {
    const center = Math.floor(total / 2);
    return Math.abs(index - center) * staggerDuration;
  }
  if (staggerFrom === "random") return Math.random() * staggerDuration * total;
  if (typeof staggerFrom === "number")
    return Math.abs(index - staggerFrom) * staggerDuration;
  return index * staggerDuration;
}

export function TextRotate({
  texts,
  rotationInterval = 2800,
  initial = { y: "100%", opacity: 0 },
  animate = { y: 0, opacity: 1 },
  exit = { y: "-120%", opacity: 0 },
  animatePresenceMode = "wait",
  animatePresenceInitial = false,
  staggerDuration = 0.025,
  staggerFrom = "first",
  transition = { type: "spring", damping: 30, stiffness: 280 },
  loop = true,
  auto = true,
  splitBy = "character",
  onNext,
  mainClassName,
  splitLevelClassName,
  elementLevelClassName,
}: TextRotateProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const next = useCallback(() => {
    setCurrentIndex((prev) => {
      const nextIdx = loop
        ? (prev + 1) % texts.length
        : Math.min(prev + 1, texts.length - 1);
      onNext?.(nextIdx);
      return nextIdx;
    });
  }, [texts.length, loop, onNext]);

  useEffect(() => {
    if (!auto) return;
    intervalRef.current = setInterval(next, rotationInterval);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [auto, next, rotationInterval]);

  const currentText = texts[currentIndex] ?? "";
  const elements = splitText(currentText, splitBy);

  return (
    <AnimatePresence
      mode={animatePresenceMode}
      initial={animatePresenceInitial}
    >
      <motion.span
        key={currentIndex}
        className={cn("flex flex-wrap whitespace-pre", mainClassName)}
      >
        <LayoutGroup>
          {elements.map((el, i) => (
            <motion.span
              key={`${currentIndex}-${i}`}
              className={cn("inline-flex", splitLevelClassName)}
              layout
            >
              {splitBy === "word" || splitBy === "line" ? (
                <motion.span
                  className={cn("inline-block", elementLevelClassName)}
                  initial={initial}
                  animate={animate}
                  exit={exit}
                  transition={{
                    ...transition,
                    delay: getStaggerDelay(
                      i,
                      elements.length,
                      staggerFrom,
                      staggerDuration
                    ),
                  }}
                >
                  {el}
                </motion.span>
              ) : (
                [...el].map((char, ci) => (
                  <motion.span
                    key={`${currentIndex}-${i}-${ci}`}
                    className={cn("inline-block", elementLevelClassName)}
                    initial={initial}
                    animate={animate}
                    exit={exit}
                    transition={{
                      ...transition,
                      delay: getStaggerDelay(
                        i + ci,
                        elements.length,
                        staggerFrom,
                        staggerDuration
                      ),
                    }}
                  >
                    {char === " " ? "\u00A0" : char}
                  </motion.span>
                ))
              )}
            </motion.span>
          ))}
        </LayoutGroup>
      </motion.span>
    </AnimatePresence>
  );
}
