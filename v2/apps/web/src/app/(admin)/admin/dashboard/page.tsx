"use client";

import { useState, useMemo } from "react";
import { ParentSize } from "@visx/responsive";
import { XlChart } from "@/visx/core/prebuilt";
import { ztris } from "@/lib/ztris-palette";
import { trpc } from "@/lib/trpc-client";
import { motion } from "framer-motion";
import { staggerContainer, staggerItem, fadeUp } from "@/lib/motion";
import { Users, FolderKanban, BarChart3 } from "lucide-react";

const STAT_CARDS = [
  { key: "userCount", label: "Total Users", icon: Users, color: "bg-teal-50 text-teal-600" },
  { key: "projectCount", label: "Total Projects", icon: FolderKanban, color: "bg-blue-50 text-blue-600" },
  { key: "simulationCount", label: "Total Simulations", icon: BarChart3, color: "bg-amber-50 text-amber-600" },
] as const;

export default function AdminDashboardPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const { data: stats } = trpc.admin.stats.useQuery();
  const { data: activeUsers } = trpc.admin.activeUsersPerDay.useQuery({ year, month });
  const { data: updatedProjects } = trpc.admin.updatedProjectsPerDay.useQuery({ year, month });

  const activeUsersChart = useMemo(() => {
    if (!activeUsers) return [];
    return Object.entries(activeUsers).map(([day, count]) => ({
      day: day.slice(-2),
      count,
    }));
  }, [activeUsers]);

  const updatedProjectsChart = useMemo(() => {
    if (!updatedProjects) return [];
    return Object.entries(updatedProjects).map(([day, count]) => ({
      day: day.slice(-2),
      count,
    }));
  }, [updatedProjects]);

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Heading */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible">
        <h1 className="text-xl font-bold text-neutral-900">Dashboard</h1>
        <p className="text-sm text-neutral-500 mt-0.5">Platform overview and activity</p>
      </motion.div>

      {/* Stat cards */}
      <motion.div
        className="grid gap-4 sm:grid-cols-3"
        variants={staggerContainer()}
        initial="hidden"
        animate="visible"
      >
        {STAT_CARDS.map((card) => {
          const Icon = card.icon;
          const value = stats?.[card.key] ?? "...";
          return (
            <motion.div
              key={card.key}
              variants={staggerItem}
              className="rounded-2xl border border-neutral-200/60 bg-white shadow-sm p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-neutral-500">{card.label}</span>
                <div className={`h-8 w-8 rounded-xl flex items-center justify-center ${card.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-neutral-900">{value}</div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Date selector */}
      <div className="flex gap-2 items-center">
        <select
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
          className="h-9 rounded-xl border border-neutral-200/60 bg-white px-3 py-1 text-sm text-neutral-700 outline-none focus:ring-2 focus:ring-neutral-200"
        >
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i + 1} value={i + 1}>
              {new Date(2000, i).toLocaleString("en", { month: "long" })}
            </option>
          ))}
        </select>
        <select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="h-9 rounded-xl border border-neutral-200/60 bg-white px-3 py-1 text-sm text-neutral-700 outline-none focus:ring-2 focus:ring-neutral-200"
        >
          {Array.from({ length: 5 }, (_, i) => {
            const y = now.getFullYear() - 2 + i;
            return <option key={y} value={y}>{y}</option>;
          })}
        </select>
      </div>

      {/* Charts */}
      <motion.div
        className="grid gap-6 lg:grid-cols-2"
        variants={staggerContainer(0.08)}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={staggerItem} className="rounded-2xl border border-neutral-200/60 bg-white shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-100">
            <h3 className="text-sm font-semibold text-neutral-900">Active Users per Day</h3>
          </div>
          <div className="p-5">
            <div className="h-[250px]">
              <ParentSize>
                {({ width, height }) => (
                  <XlChart
                    type="xlColumnClustered"
                    data={activeUsersChart}
                    width={width}
                    height={height}
                    palette={[ztris.teal[500]]}
                    showLegend={false}
                    showGrid={true}
                    columnMapping={{ label: "day", values: "count" }}
                    animate={true}
                  />
                )}
              </ParentSize>
            </div>
          </div>
        </motion.div>

        <motion.div variants={staggerItem} className="rounded-2xl border border-neutral-200/60 bg-white shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-100">
            <h3 className="text-sm font-semibold text-neutral-900">Updated Projects per Day</h3>
          </div>
          <div className="p-5">
            <div className="h-[250px]">
              <ParentSize>
                {({ width, height }) => (
                  <XlChart
                    type="xlColumnClustered"
                    data={updatedProjectsChart}
                    width={width}
                    height={height}
                    palette={[ztris.positive]}
                    showLegend={false}
                    showGrid={true}
                    columnMapping={{ label: "day", values: "count" }}
                    animate={true}
                  />
                )}
              </ParentSize>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
