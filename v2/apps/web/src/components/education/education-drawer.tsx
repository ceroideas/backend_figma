"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { MarkdownRenderer } from "./markdown-renderer";
import type { PageEducation } from "@/content/education/types";

interface EducationDrawerProps {
  open: boolean;
  onClose: () => void;
  content: PageEducation;
}

export function EducationDrawer({ open, onClose, content }: EducationDrawerProps) {
  const [activeSection, setActiveSection] = useState(0);
  const section = content.sections[activeSection];

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-50 bg-black/20 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-xl bg-white shadow-2xl flex flex-col"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            {/* Header */}
            <div className="flex items-start gap-4 px-6 pt-6 pb-4 border-b border-neutral-100/60">
              <div className="flex items-center justify-center h-10 w-10 rounded-2xl bg-neutral-100 shrink-0">
                <BookOpen className="h-5 w-5 text-neutral-500" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold text-neutral-900 leading-tight">
                  {content.title}
                </h2>
                <p className="text-sm text-neutral-400 mt-0.5">
                  {content.subtitle}
                </p>
              </div>
              <button
                onClick={onClose}
                className="flex items-center justify-center h-9 w-9 rounded-xl text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Section tabs */}
            <div className="px-6 py-3 border-b border-neutral-100/60 overflow-x-auto">
              <div className="flex gap-1.5">
                {content.sections.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => setActiveSection(i)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-200",
                      activeSection === i
                        ? "bg-neutral-900 text-white shadow-sm"
                        : "text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100"
                    )}
                  >
                    {s.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={section?.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  {section && <MarkdownRenderer content={section.content} />}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Crystal Ball note */}
            {content.crystalBallNote && (
              <div className="px-6 py-4 border-t border-neutral-100/60 bg-amber-50/50">
                <div className="flex gap-2.5">
                  <span className="text-amber-500 text-sm shrink-0">💡</span>
                  <div className="text-xs text-amber-800 leading-relaxed">
                    <MarkdownRenderer content={content.crystalBallNote} />
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
