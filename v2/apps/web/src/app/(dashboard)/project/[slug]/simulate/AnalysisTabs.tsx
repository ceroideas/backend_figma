"use client";

import { useState } from "react";
import { BarChart3, Grid3x3, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import type { CsvDataRow, NodeFormatMap } from "@ztris/shared";
import { DriverStackTab } from "./DriverStackTab";
import { DependencyMapTab } from "./DependencyMapTab";
import { TailAnatomyTab } from "./TailAnatomyTab";

type TabKey = "drivers" | "dependencies" | "tail";

interface AnalysisTabsProps {
  samples: number[];
  csvData: CsvDataRow[];
  selectedColor: string;
  activeNodeNames: string[];
  samplingMethod?: string;
  nodeFormatMap?: NodeFormatMap;
  nodeUnitMap?: Record<string, string | null>;
}

const TABS: { key: TabKey; label: string; icon: typeof BarChart3 }[] = [
  { key: "drivers", label: "Driver Stack", icon: BarChart3 },
  { key: "dependencies", label: "Dependency Map", icon: Grid3x3 },
  { key: "tail", label: "Tail Anatomy", icon: AlertTriangle },
];

export function AnalysisTabs({
  samples,
  csvData,
  selectedColor,
  activeNodeNames,
  samplingMethod,
  nodeFormatMap,
  nodeUnitMap,
}: AnalysisTabsProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("drivers");

  if (!csvData.length || !samples.length) return null;

  return (
    <div className="rounded-2xl border border-neutral-200/60 bg-white shadow-sm overflow-hidden">
      {/* Tab bar */}
      <div className="flex border-b border-neutral-100">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-5 py-3 text-xs font-medium transition-colors relative ${
                isActive
                  ? "text-neutral-900"
                  : "text-neutral-400 hover:text-neutral-600"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
              {isActive && (
                <motion.div
                  layoutId="analysis-tab-indicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-neutral-900"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div className="p-5">
        <AnimatePresence mode="wait">
          {activeTab === "drivers" && (
            <motion.div key="drivers" variants={fadeUp} initial="hidden" animate="visible" exit="hidden">
              <DriverStackTab
                csvData={csvData}
                samples={samples}
                nodeNames={activeNodeNames}
                color={selectedColor}
                samplingMethod={samplingMethod}
                nodeFormatMap={nodeFormatMap}
                nodeUnitMap={nodeUnitMap}
              />
            </motion.div>
          )}
          {activeTab === "dependencies" && (
            <motion.div key="dependencies" variants={fadeUp} initial="hidden" animate="visible" exit="hidden">
              <DependencyMapTab
                csvData={csvData}
                nodeNames={activeNodeNames}
                color={selectedColor}
              />
            </motion.div>
          )}
          {activeTab === "tail" && (
            <motion.div key="tail" variants={fadeUp} initial="hidden" animate="visible" exit="hidden">
              <TailAnatomyTab
                csvData={csvData}
                samples={samples}
                nodeNames={activeNodeNames}
                color={selectedColor}
                nodeFormatMap={nodeFormatMap}
                nodeUnitMap={nodeUnitMap}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
