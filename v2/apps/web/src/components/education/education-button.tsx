"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { spring } from "@/lib/motion";
import { getPageContent, resolveIcon } from "@/content/education";
import { EducationDrawer } from "./education-drawer";

interface EducationButtonProps {
  pageSlug: string;
}

export function EducationButton({ pageSlug }: EducationButtonProps) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const content = getPageContent(pageSlug);

  if (!content) return null;

  const Icon = resolveIcon(content.meta?.iconName ?? "BookText");

  return (
    <>
      <motion.button
        layout
        onClick={() => setOpen(true)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        transition={spring.snappy}
        className={cn(
          "relative flex items-center gap-2 overflow-hidden transition-colors duration-200",
          hovered
            ? "bg-[#f0fdfa] border-[#99f6e4] shadow-sm rounded-xl px-3 py-2"
            : "bg-teal-500/[0.06] border-teal-500/[0.12] rounded-xl px-2.5 py-2",
          "border",
          open && "ring-1 ring-teal-400/30"
        )}
        style={
          !hovered
            ? {
                clipPath:
                  "polygon(0% 0%, 100% 0%, 100% 78%, 50% 100%, 0% 78%)",
              }
            : undefined
        }
        title={!hovered ? content.title : undefined}
      >
        <Icon className="h-3.5 w-3.5 text-teal-600 shrink-0" />
        <AnimatePresence>
          {hovered && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.15 }}
              className="text-[11px] font-medium text-teal-700 whitespace-nowrap overflow-hidden"
            >
              {content.title}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <EducationDrawer
        open={open}
        onClose={() => setOpen(false)}
        content={content}
      />
    </>
  );
}
