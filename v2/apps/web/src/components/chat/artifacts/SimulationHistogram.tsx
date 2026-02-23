"use client";

interface SimulationHistogramProps {
  output: {
    steps: number;
    sampleCount: number;
    percentiles: Record<string, number>;
    executionTime: number;
    mean: number;
    min: number;
    max: number;
    stdDev: number;
  };
}

export function SimulationHistogram({ output }: SimulationHistogramProps) {
  const {
    steps,
    sampleCount,
    percentiles,
    executionTime,
    mean,
    min,
    max,
    stdDev,
  } = output;

  const fmt = (n: number) =>
    n.toLocaleString("de-DE", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

  // Build percentile bars
  const pctEntries = Object.entries(percentiles)
    .map(([k, v]) => ({ pct: Number(k), value: v }))
    .sort((a, b) => a.pct - b.pct);

  const maxVal = Math.max(...pctEntries.map((e) => Math.abs(e.value)), 1);

  return (
    <div className="my-2 rounded-lg border bg-card p-3">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Simulation Results
        </span>
        <span className="text-[10px] text-muted-foreground">
          {steps.toLocaleString()} iterations in {executionTime.toFixed(2)}s
        </span>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-2 mb-3">
        {[
          { label: "Mean", value: fmt(mean) },
          { label: "Std Dev", value: fmt(stdDev) },
          { label: "Min", value: fmt(min) },
          { label: "Max", value: fmt(max) },
        ].map((s) => (
          <div
            key={s.label}
            className="text-center rounded bg-muted/50 px-2 py-1.5"
          >
            <div className="text-[10px] text-muted-foreground">{s.label}</div>
            <div className="text-xs font-semibold">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Percentile bars */}
      <div className="space-y-1">
        <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1">
          Percentiles
        </div>
        {pctEntries.map(({ pct, value }) => {
          const width = Math.max((Math.abs(value) / maxVal) * 100, 2);
          const isKey = pct === 0 || pct === 50 || pct === 100;
          return (
            <div key={pct} className="flex items-center gap-2">
              <span
                className={`w-7 text-right text-[10px] ${
                  isKey
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground"
                }`}
              >
                P{pct}
              </span>
              <div className="flex-1 h-3 rounded-sm bg-muted/30 overflow-hidden">
                <div
                  className={`h-full rounded-sm transition-all ${
                    pct === 50 ? "bg-blue-500" : "bg-blue-300 dark:bg-blue-700"
                  }`}
                  style={{ width: `${width}%` }}
                />
              </div>
              <span
                className={`w-20 text-right text-[10px] tabular-nums ${
                  isKey
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground"
                }`}
              >
                {fmt(value)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
