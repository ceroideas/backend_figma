"use client";

import { useCallback } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";
import dragData from "chartjs-plugin-dragdata";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip,
  Legend,
  dragData
);

interface UniteChartProps {
  yearKeys: string[];
  modelYears: Record<string, number>;
  chartKey: number;
  isLocked: boolean;
  onYearValueChange: (year: string, value: string) => void;
}

export function UniteChart({
  yearKeys,
  modelYears,
  chartKey,
  isLocked,
  onYearValueChange,
}: UniteChartProps) {
  const chartValues = yearKeys.map((k) => modelYears[k] || 0);
  const maxValue = Math.max(...chartValues, 1);
  const yMax = maxValue * 1.2 < 100 ? 100 : maxValue * 1.2;

  const chartData = {
    labels: yearKeys,
    datasets: [
      {
        label: "#",
        data: chartValues,
        fill: true,
        tension: chartValues.length > 1 ? 0.4 : 0,
        borderWidth: chartValues.length > 1 ? 1 : 0,
        borderColor: chartValues.length > 1 ? "#36a2eb" : "transparent",
        pointRadius: chartValues.length === 1 ? 10 : 5,
        pointHitRadius: 25,
        backgroundColor: "rgba(54, 162, 235, 0.2)",
      },
    ],
  };

  const handleDragEnd = useCallback(
    (_e: unknown, _datasetIndex: number, index: number, value: number) => {
      const year = yearKeys[index];
      if (!year) return;
      onYearValueChange(year, String(value));
    },
    [yearKeys, onYearValueChange]
  );

  const chartOptions = {
    animation: false as const,
    scales: {
      y: {
        min: 0,
        max: yMax,
        ticks: {
          callback: function (value: any) {
            return Number(value).toLocaleString("de-DE");
          },
        },
      },
    },
    plugins: {
      legend: { display: false },
      dragData: !isLocked,
    },
    onHover: (event: any) => {
      if (event?.native?.target) {
        event.native.target.style.cursor = isLocked ? "default" : "grab";
      }
    },
    ...(!isLocked ? {
      onDragStart: (_e: any, _el: any, _ds: any, _i: any) => {},
      onDragEnd: handleDragEnd,
    } : {}),
  };

  return (
    <div className="px-4">
      <Line key={chartKey} data={chartData} options={chartOptions} />
    </div>
  );
}
