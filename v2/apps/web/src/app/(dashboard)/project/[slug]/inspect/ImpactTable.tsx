"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { staggerContainer, tableRowStagger } from "@/lib/motion";
import type { NodeImpact } from "@ztris/shared";

interface ImpactTableProps {
  impacts: NodeImpact[];
  year1: number;
  year2: number;
  labelA?: string;
  labelB?: string;
}

const fmt = (v: number) =>
  v.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export function ImpactTable({ impacts, year1, year2, labelA, labelB }: ImpactTableProps) {
  if (impacts.length === 0) return null;

  const totalImpact = impacts.reduce((sum, r) => sum + r.impact, 0);
  const totalPct = impacts.reduce((sum, r) => sum + r.percentage, 0);

  return (
    <div className="rounded-3xl border border-neutral-200/60 bg-white shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-neutral-100 bg-neutral-50/50">
              <th className="text-left py-3 px-5 text-xs font-semibold text-neutral-400 uppercase tracking-wider w-10">
                #
              </th>
              <th className="text-left py-3 px-5 text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                Variable
              </th>
              <th className="text-right py-3 px-5 text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                {labelA ?? year1}
              </th>
              <th className="text-right py-3 px-5 text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                {labelB ?? year2}
              </th>
              <th className="text-right py-3 px-5 text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                Impact
              </th>
              <th className="text-right py-3 px-5 text-xs font-semibold text-neutral-400 uppercase tracking-wider w-20">
                %
              </th>
            </tr>
          </thead>
          <motion.tbody
            className="divide-y divide-neutral-100"
            variants={staggerContainer()}
            initial="hidden"
            animate="visible"
          >
            {impacts.map((row) => (
              <motion.tr
                key={row.nodeId}
                variants={tableRowStagger}
                className="hover:bg-neutral-50/50 transition-colors"
              >
                <td className="py-3 px-5">
                  <span className="text-[10px] font-bold bg-neutral-100 text-neutral-900 rounded-md w-6 h-6 inline-flex items-center justify-center">
                    {row.letter}
                  </span>
                </td>
                <td className="py-3 px-5 font-medium text-neutral-900">
                  {row.name}
                </td>
                <td className="py-3 px-5 text-right font-mono tabular-nums text-neutral-500">
                  {fmt(row.oldValue)}
                </td>
                <td className="py-3 px-5 text-right font-mono tabular-nums text-neutral-500">
                  {fmt(row.newValue)}
                </td>
                <td
                  className={cn(
                    "py-3 px-5 text-right font-mono tabular-nums font-semibold",
                    row.impact >= 0 ? "text-emerald-600" : "text-red-600"
                  )}
                >
                  {row.impact >= 0 ? "+" : ""}
                  {fmt(row.impact)}
                </td>
                <td
                  className={cn(
                    "py-3 px-5 text-right font-mono tabular-nums font-medium",
                    row.percentage >= 0 ? "text-emerald-600" : "text-red-600"
                  )}
                >
                  {row.percentage >= 0 ? "+" : ""}
                  {row.percentage.toFixed(1)}%
                </td>
              </motion.tr>
            ))}
          </motion.tbody>
          <tfoot>
            <tr className="border-t-2 border-neutral-200 bg-neutral-50/50">
              <td className="py-3 px-5" />
              <td className="py-3 px-5 font-semibold text-neutral-900 text-xs uppercase tracking-wider">
                Total
              </td>
              <td className="py-3 px-5" />
              <td className="py-3 px-5" />
              <td
                className={cn(
                  "py-3 px-5 text-right font-mono tabular-nums font-bold",
                  totalImpact >= 0 ? "text-emerald-600" : "text-red-600"
                )}
              >
                {totalImpact >= 0 ? "+" : ""}
                {fmt(totalImpact)}
              </td>
              <td
                className={cn(
                  "py-3 px-5 text-right font-mono tabular-nums font-bold",
                  totalPct >= 0 ? "text-emerald-600" : "text-red-600"
                )}
              >
                {totalPct >= 0 ? "+" : ""}
                {totalPct.toFixed(1)}%
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
