"use client";

import { useMemo, useState, useCallback } from "react";
import { ParentSize } from "@visx/responsive";
import { computeCorrelationMatrix, type CsvDataRow } from "@ztris/shared";
import { ztris } from "@/lib/ztris-palette";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import { ScatterPlot } from "./ScatterPlot";
import { Copy } from "lucide-react";
import { toast } from "sonner";

interface DependencyMapTabProps {
  csvData: CsvDataRow[];
  nodeNames: string[];
  color: string;
}

type Method = "pearson" | "spearman";

const TOP_K = 15;
const HEATMAP_MAX = 30;

function interpolateColor(value: number): string {
  // -1 → red, 0 → white, +1 → teal
  const t = (value + 1) / 2; // 0..1
  if (t <= 0.5) {
    // red → white
    const s = t / 0.5;
    const r = 224;
    const g = Math.round(112 + (255 - 112) * s);
    const b = Math.round(112 + (255 - 112) * s);
    return `rgb(${r},${g},${b})`;
  }
  // white → teal
  const s = (t - 0.5) / 0.5;
  const r = Math.round(255 - (255 - 13) * s);
  const g = Math.round(255 - (255 - 148) * s);
  const b = Math.round(255 - (255 - 136) * s);
  return `rgb(${r},${g},${b})`;
}

const CELL_SIZE = 44;
const LABEL_WIDTH = 80;
const LABEL_HEIGHT = 80;

interface CorrelationPair {
  nodeA: string;
  nodeB: string;
  value: number;
  idxA: number;
  idxB: number;
}

export function DependencyMapTab({ csvData, nodeNames, color }: DependencyMapTabProps) {
  const [method, setMethod] = useState<Method>("spearman");
  const [hoveredCell, setHoveredCell] = useState<{ i: number; j: number } | null>(null);
  const [selectedPair, setSelectedPair] = useState<{ i: number; j: number } | null>(null);
  const [showAll, setShowAll] = useState(false);

  const corrMatrix = useMemo(
    () => computeCorrelationMatrix(csvData, nodeNames, method),
    [csvData, nodeNames, method]
  );

  const n = corrMatrix.nodeNames.length;
  const isLarge = n > TOP_K;
  const isTooLarge = n > HEATMAP_MAX;

  // Extract top-K pairs sorted by |correlation|
  const topPairs = useMemo(() => {
    if (!isLarge) return [];
    const pairs: CorrelationPair[] = [];
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        pairs.push({
          nodeA: corrMatrix.nodeNames[i],
          nodeB: corrMatrix.nodeNames[j],
          value: corrMatrix.matrix[i][j],
          idxA: i,
          idxB: j,
        });
      }
    }
    pairs.sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
    return pairs.slice(0, TOP_K);
  }, [corrMatrix, n, isLarge]);

  const showHeatmap = !isLarge || (showAll && !isTooLarge);

  const svgW = LABEL_WIDTH + n * CELL_SIZE;
  const svgH = LABEL_HEIGHT + n * CELL_SIZE;

  const handleCellClick = useCallback((i: number, j: number) => {
    if (i === j) return;
    setSelectedPair((prev) =>
      prev?.i === i && prev?.j === j ? null : { i, j }
    );
  }, []);

  const handlePairClick = useCallback((pair: CorrelationPair) => {
    setSelectedPair((prev) =>
      prev?.i === pair.idxA && prev?.j === pair.idxB ? null : { i: pair.idxA, j: pair.idxB }
    );
  }, []);

  const handleCopyAsTarget = useCallback(async () => {
    try {
      const payload = {
        nodeIds: corrMatrix.nodeNames,
        matrix: corrMatrix.matrix,
      };
      await navigator.clipboard.writeText(JSON.stringify(payload));
      toast.success("Copied correlation matrix to clipboard");
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  }, [corrMatrix]);

  if (n === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-sm text-neutral-400">
        Not enough nodes for correlation analysis.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Method toggle */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-neutral-500">
          Observed correlations between input nodes from this simulation run.
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyAsTarget}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-neutral-500 hover:text-neutral-700 bg-white border border-neutral-200/60 rounded-lg hover:bg-neutral-50 transition-colors"
          >
            <Copy className="h-3 w-3" />
            Copy as target matrix
          </button>
          <div className="flex rounded-lg border border-neutral-200/60 overflow-hidden">
            {(["spearman", "pearson"] as Method[]).map((m) => (
              <button
                key={m}
                onClick={() => setMethod(m)}
                className={`px-3 py-1.5 text-[11px] font-medium transition-colors ${
                  method === m
                    ? "bg-neutral-900 text-white"
                    : "bg-white text-neutral-500 hover:bg-neutral-50"
                }`}
              >
                {m === "spearman" ? "Spearman" : "Pearson"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Top-K pair list (shown when large node count) */}
      {isLarge && !showHeatmap && (
        <div className="space-y-1">
          <div className="flex items-center gap-3 px-2 py-1 text-[10px] font-medium text-neutral-400 uppercase tracking-wider">
            <span className="w-24">Node A</span>
            <span className="w-24">Node B</span>
            <span className="flex-1" />
            <span className="w-16 text-right">Correlation</span>
          </div>
          {topPairs.map((pair) => {
            const isSelected =
              selectedPair?.i === pair.idxA && selectedPair?.j === pair.idxB;
            const absVal = Math.abs(pair.value);
            const barColor = pair.value >= 0 ? ztris.positive : ztris.negative;

            return (
              <button
                key={`${pair.idxA}-${pair.idxB}`}
                className={`w-full flex items-center gap-3 px-2 py-2 rounded-lg transition-colors text-left ${
                  isSelected ? "bg-neutral-100" : "hover:bg-neutral-50"
                }`}
                onClick={() => handlePairClick(pair)}
              >
                <span className="text-xs font-medium text-neutral-700 w-24 truncate">
                  {pair.nodeA}
                </span>
                <span className="text-xs font-medium text-neutral-700 w-24 truncate">
                  {pair.nodeB}
                </span>
                <div className="flex-1 h-4 relative">
                  <div
                    className="absolute inset-y-0 left-0 rounded transition-all duration-300"
                    style={{
                      width: `${Math.max(absVal * 100, 2)}%`,
                      backgroundColor: barColor,
                      opacity: 0.5,
                    }}
                  />
                </div>
                <span className="text-[11px] font-mono text-neutral-600 w-16 text-right tabular-nums">
                  {pair.value >= 0 ? "+" : ""}{pair.value.toFixed(3)}
                </span>
              </button>
            );
          })}

          {/* Show all / heatmap toggle */}
          {!isTooLarge && (
            <button
              onClick={() => setShowAll(true)}
              className="w-full text-center py-2 text-[11px] font-medium text-neutral-400 hover:text-neutral-600 transition-colors"
            >
              Show full heatmap ({n} nodes)
            </button>
          )}
          {isTooLarge && (
            <p className="text-center py-2 text-[10px] text-neutral-400">
              Full heatmap disabled for {n} nodes (max {HEATMAP_MAX}). Showing top {TOP_K} pairs.
            </p>
          )}
        </div>
      )}

      {/* Heatmap */}
      {showHeatmap && (
        <>
          {isLarge && (
            <button
              onClick={() => setShowAll(false)}
              className="text-[11px] font-medium text-neutral-400 hover:text-neutral-600 transition-colors"
            >
              Show top {TOP_K} pairs instead
            </button>
          )}
          <div className="overflow-x-auto">
            <svg width={svgW} height={svgH} className="block">
              {/* Column labels (rotated) */}
              {corrMatrix.nodeNames.map((name, j) => (
                <text
                  key={`col-${j}`}
                  x={LABEL_WIDTH + j * CELL_SIZE + CELL_SIZE / 2}
                  y={LABEL_HEIGHT - 6}
                  textAnchor="end"
                  fontSize={9}
                  fill="#737373"
                  fontWeight={500}
                  transform={`rotate(-45, ${LABEL_WIDTH + j * CELL_SIZE + CELL_SIZE / 2}, ${LABEL_HEIGHT - 6})`}
                >
                  {name.length > 12 ? name.slice(0, 11) + "…" : name}
                </text>
              ))}

              {/* Rows */}
              {corrMatrix.nodeNames.map((name, i) => (
                <g key={`row-${i}`}>
                  {/* Row label */}
                  <text
                    x={LABEL_WIDTH - 6}
                    y={LABEL_HEIGHT + i * CELL_SIZE + CELL_SIZE / 2 + 3}
                    textAnchor="end"
                    fontSize={9}
                    fill="#737373"
                    fontWeight={500}
                  >
                    {name.length > 12 ? name.slice(0, 11) + "…" : name}
                  </text>

                  {/* Cells */}
                  {corrMatrix.matrix[i].map((val, j) => {
                    const isHovered = hoveredCell?.i === i && hoveredCell?.j === j;
                    const isSelected = selectedPair?.i === i && selectedPair?.j === j;
                    return (
                      <g key={`cell-${i}-${j}`}>
                        <rect
                          x={LABEL_WIDTH + j * CELL_SIZE + 1}
                          y={LABEL_HEIGHT + i * CELL_SIZE + 1}
                          width={CELL_SIZE - 2}
                          height={CELL_SIZE - 2}
                          rx={4}
                          fill={interpolateColor(val)}
                          stroke={isSelected ? "#171717" : isHovered ? "#a3a3a3" : "transparent"}
                          strokeWidth={isSelected ? 2 : 1}
                          className="cursor-pointer transition-colors"
                          onMouseEnter={() => setHoveredCell({ i, j })}
                          onMouseLeave={() => setHoveredCell(null)}
                          onClick={() => handleCellClick(i, j)}
                        />
                        {/* Value text on diagonal and hover */}
                        {(i === j || isHovered) && (
                          <text
                            x={LABEL_WIDTH + j * CELL_SIZE + CELL_SIZE / 2}
                            y={LABEL_HEIGHT + i * CELL_SIZE + CELL_SIZE / 2 + 3}
                            textAnchor="middle"
                            fontSize={9}
                            fontFamily="monospace"
                            fill={Math.abs(val) > 0.5 ? "#fff" : "#525252"}
                            pointerEvents="none"
                          >
                            {val.toFixed(2)}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              ))}
            </svg>
          </div>

          {/* Tooltip info */}
          {hoveredCell && hoveredCell.i !== hoveredCell.j && (
            <div className="text-xs text-neutral-500 px-1">
              {corrMatrix.nodeNames[hoveredCell.i]} vs {corrMatrix.nodeNames[hoveredCell.j]}:
              <span className="font-mono font-semibold ml-1">
                r = {corrMatrix.matrix[hoveredCell.i][hoveredCell.j].toFixed(3)}
              </span>
            </div>
          )}
        </>
      )}

      {/* Selected pair scatter plot */}
      <AnimatePresence>
        {selectedPair && selectedPair.i !== selectedPair.j && (
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="p-3 rounded-xl border border-neutral-200/60 bg-neutral-50/50"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-neutral-700">
                {corrMatrix.nodeNames[selectedPair.i]} vs {corrMatrix.nodeNames[selectedPair.j]}
                <span className="ml-2 font-mono text-neutral-500">
                  r = {corrMatrix.matrix[selectedPair.i][selectedPair.j].toFixed(3)}
                </span>
              </span>
              <button
                onClick={() => setSelectedPair(null)}
                className="text-[10px] text-neutral-400 hover:text-neutral-600"
              >
                Close
              </button>
            </div>
            <div className="h-[220px]">
              <ParentSize>
                {({ width, height }) => (
                  <ScatterPlot
                    xs={csvData.map((row) => Number(row[corrMatrix.nodeNames[selectedPair.i]]) || 0)}
                    ys={csvData.map((row) => Number(row[corrMatrix.nodeNames[selectedPair.j]]) || 0)}
                    xLabel={corrMatrix.nodeNames[selectedPair.i]}
                    yLabel={corrMatrix.nodeNames[selectedPair.j]}
                    width={width}
                    height={height}
                    color={color}
                    showRegression
                  />
                )}
              </ParentSize>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
