"use client";

import { useMemo, useState } from "react";
import { computeBusinessQuestions, type BusinessQuestion } from "@ztris/shared";
import { AlertTriangle, TrendingDown, TrendingUp, Target } from "lucide-react";

const fmt = (v: number) =>
  v.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const ICONS: Record<string, typeof AlertTriangle> = {
  "p-loss": AlertTriangle,
  "p-miss-plan": Target,
  "worst-5pct": TrendingDown,
  "best-5pct": TrendingUp,
};

const SEVERITY_COLORS: Record<string, string> = {
  high: "border-red-200 bg-red-50/50",
  medium: "border-amber-200 bg-amber-50/50",
  low: "border-emerald-200 bg-emerald-50/50",
};

const SEVERITY_ICON_COLORS: Record<string, string> = {
  high: "text-red-500",
  medium: "text-amber-500",
  low: "text-emerald-500",
};

function formatValue(q: BusinessQuestion): string {
  switch (q.unit) {
    case "probability":
      return `${(q.value * 100).toFixed(1)}%`;
    case "currency":
      return `€${fmt(q.value)}`;
    case "percentage":
      return `${q.value.toFixed(1)}%`;
  }
}

interface BusinessQuestionTilesProps {
  samples: number[];
  planTarget?: number;
  breakEvenPoint?: number;
}

export function BusinessQuestionTiles({
  samples,
  planTarget,
  breakEvenPoint,
}: BusinessQuestionTilesProps) {
  const [expanded, setExpanded] = useState(false);

  const questions = useMemo(
    () => computeBusinessQuestions(samples, { planTarget, breakEvenPoint }),
    [samples, planTarget, breakEvenPoint]
  );

  if (questions.length === 0) return null;

  return (
    <div className="rounded-2xl border border-neutral-200/60 bg-white p-5 shadow-sm">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex items-center justify-between w-full"
      >
        <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
          Business Questions
        </span>
        <span className="text-[10px] text-neutral-400">
          {expanded ? "Collapse" : "Expand"}
        </span>
      </button>

      {expanded && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
          {questions.map((q) => {
            const Icon = ICONS[q.id] ?? AlertTriangle;
            return (
              <div
                key={q.id}
                className={`rounded-xl border p-4 transition-colors ${SEVERITY_COLORS[q.severity]}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 ${SEVERITY_ICON_COLORS[q.severity]}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-neutral-600 leading-relaxed">{q.question}</p>
                    <p className="text-lg font-bold tabular-nums mt-1 text-neutral-900">
                      {formatValue(q)}
                    </p>
                    <p className="text-[10px] text-neutral-400 mt-1">{q.explanation}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
