"use client";

import { useState, useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  type ChartData,
  type ChartOptions,
} from "chart.js";
import { Chart } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

/**
 * Shared distribution chart preview + parameter editor.
 *   - edit-variable.component.ts (lines 1016-2147)
 *   - simulation-shape-modal.component.ts (lines 246-1361)
 *
 * Both components share identical chart generation logic.
 * This extracts it into a single reusable React component.
 */

export const DISTRIBUTION_NAMES = [
  "Normal",
  "Uniforme",
  "Exponencial",
  "Triangular",
  "Poisson",
  "Binominal",
  "Lognormal",
  "Geometric",
  "Weibull",
  "Beta",
  "Hypergeometric",
];

export interface DistributionShape {
  name: string;
  mean: number;
  stDev: number;
  min: number;
  max: number;
  mode: number;
  rate: number;
  lamda: number;
  trials: number;
  probability: number;
  form: number;
  scale: number;
  alpha: number;
  beta: number;
  success: number;
  population: number;
  type: string;
}

export const defaultDistShape: DistributionShape = {
  name: "Normal",
  mean: 0,
  stDev: 1,
  min: 0,
  max: 0,
  mode: 0,
  rate: 0,
  lamda: 0,
  trials: 0,
  probability: 0,
  form: 0,
  scale: 0,
  alpha: 0,
  beta: 0,
  success: 0,
  population: 0,
  type: "static",
};

// ============================================================
// Chart generation functions
// ============================================================

function generateNormalChartData(mean: number, stDev: number) {
  const mu = +mean;
  const sigma = +stDev || 1;
  const samples = 1000;
  const s: number[] = [];
  for (let i = 0; i < samples; i++) {
    s.push(mu + sigma * Math.sqrt(-2.0 * Math.log(Math.random())) * Math.cos(2.0 * Math.PI * Math.random()));
  }
  let histogram = new Array(samples).fill(0);
  for (let i = 0; i < s.length; i++) {
    histogram[Math.floor(((s[i] - mu + 5 * sigma) / (10 * sigma)) * 100)]++;
  }
  const binWidth = (10 * sigma) / 100;
  histogram = histogram.map((v: number) => v / (binWidth * s.length));
  const x = Array.from({ length: 100 }, (_, i) => mu - 5 * sigma + (i * (10 * sigma)) / 100);
  const y = x.map((xVal) => (1 / (sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-((+xVal - mu) ** 2) / (2 * sigma ** 2)));
  return {
    data: {
      labels: x.map((v) => v.toFixed(2)),
      datasets: [
        { label: "Theoretical distribution", data: y, backgroundColor: "rgba(255, 0, 0, 0.5)", borderColor: "rgba(255, 0, 0, 1)", borderWidth: 1, type: "line" as const },
        { label: "Normal", data: histogram.slice(0, 100), backgroundColor: "#8C64B1", borderColor: "#8C64B1", borderWidth: 1, type: "bar" as const },
      ],
    },
    options: { scales: { y: { display: false } }, plugins: { legend: { display: true } } },
  };
}

function generateUniformChartData(minVal: number, maxVal: number) {
  const min = +minVal; const max = +maxVal || 1;
  const s: number[] = [];
  for (let i = 0; i < 1000; i++) s.push(min + Math.random() * (max - min));
  let histogram = new Array(15).fill(0);
  for (let i = 0; i < s.length; i++) { const idx = Math.floor((s[i] - min) / ((max - min) / 15)); if (idx >= 0 && idx < 15) histogram[idx]++; }
  const binWidth = (max - min) / 15;
  histogram = histogram.map((v: number) => v / (binWidth * s.length));
  return {
    data: {
      labels: Array.from({ length: 15 }, (_, i) => (min + i * binWidth).toFixed(2)),
      datasets: [
        { type: "line" as const, label: "Theoretical distribution", fill: false, data: Array.from({ length: 15 }, () => 1), backgroundColor: "rgba(255, 0, 0, 0.5)", borderColor: "rgba(255, 0, 0, 1)", borderWidth: 2 },
        { type: "bar" as const, label: "Uniform", data: histogram, backgroundColor: "#8C64B1", borderColor: "#8C64B1", borderWidth: 1 },
      ],
    },
    options: { scales: {}, plugins: { legend: { display: true } } },
  };
}

function generateExponentialChartData(rateVal: number) {
  const rate = +rateVal || 1; const numBins = 50;
  const s: number[] = [];
  for (let i = 0; i < 1000; i++) s.push(-rate * Math.log(1.0 - Math.random()));
  const maxSample = Math.max(...s);
  const binWidth = Math.max(maxSample / numBins, 0.1);
  let histogram = new Array(numBins).fill(0);
  for (let i = 0; i < s.length; i++) { const binIndex = Math.min(Math.floor(s[i] / binWidth), numBins - 1); histogram[binIndex]++; }
  histogram = histogram.map((v: number) => v / (binWidth * s.length));
  const bins = Array.from({ length: numBins }, (_, i) => i * binWidth);
  const pdf = bins.map((bin) => Math.exp(-bin * rate));
  return {
    data: {
      labels: bins.map((b) => b.toFixed(2)),
      datasets: [
        { label: "Theoretical distribution", data: pdf, fill: false, borderColor: "rgba(255, 0, 0, 1)", borderWidth: 1, type: "line" as const },
        { label: "Exponential", data: histogram, backgroundColor: "#8C64B1", borderColor: "#8C64B1", borderWidth: 1, type: "bar" as const },
      ],
    },
    options: { scales: { y: { display: false } }, plugins: { legend: { display: true } } },
  };
}

function generateTriangularChartData(minVal: number, modeVal: number, maxVal: number) {
  const low = +minVal; const mode = +modeVal; const high = +maxVal || 1; const sampleSize = 1000;
  const samples: number[] = [];
  for (let i = 0; i < sampleSize; i++) {
    const u = Math.random(); const f = (mode - low) / (high - low);
    samples.push(u <= f ? low + Math.sqrt(u * (high - low) * (mode - low)) : high - Math.sqrt((1 - u) * (high - low) * (high - mode)));
  }
  const numBins = 20; const binWidth = (high - low) / numBins; const histogram = new Array(numBins).fill(0);
  samples.forEach((v) => { if (v >= low && v <= high) { histogram[Math.min(Math.floor((v - low) / binWidth), numBins - 1)]++; } });
  const labels = Array.from({ length: numBins }, (_, i) => +(low + i * binWidth));
  const data = histogram.map((c: number) => c / sampleSize / binWidth);
  const pdf = labels.map((x) => x < mode ? (2 * (x - low)) / ((high - low) * (mode - low)) : (2 * (high - x)) / ((high - low) * (high - mode)));
  return {
    data: {
      labels: labels.map((l) => l.toFixed(2)),
      datasets: [
        { label: "Theoretical distribution", data: pdf, borderColor: "#FF6347", borderWidth: 2, fill: false, type: "line" as const, yAxisID: "y1" },
        { label: "Histogram", data, backgroundColor: "#8C64B1", borderColor: "#8C64B1", borderWidth: 1, type: "bar" as const, yAxisID: "y" },
      ],
    },
    options: {
      scales: {
        x: { title: { display: true, text: "Value" } },
        y: { beginAtZero: true, title: { display: true, text: "Frequency" }, position: "left" as const },
        y1: { beginAtZero: true, title: { display: true, text: "Probability Density" }, position: "right" as const, grid: { drawOnChartArea: false } },
      },
      plugins: { legend: { display: true } },
    },
  };
}

function generatePoissonChartData(lamdaVal: number) {
  const lambda = +lamdaVal || 1; const sampleSize = 1000;
  function factorial(n: number): number { if (n <= 1) return 1; let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }
  function poissonPMF(lam: number, k: number) { return (Math.pow(lam, k) * Math.exp(-lam)) / factorial(k); }
  const samples: number[] = [];
  for (let i = 0; i < sampleSize; i++) { let L = Math.exp(-lambda); let k = 0; let p = 1.0; do { k++; p *= Math.random(); } while (p > L); samples.push(k - 1); }
  const maxVal = Math.max(...samples); const minVal = Math.min(...samples); const numBins = maxVal - minVal + 1;
  let histogram = new Array(numBins).fill(0);
  for (let i = 0; i < samples.length; i++) histogram[samples[i] - minVal]++;
  for (let i = 0; i < histogram.length; i++) histogram[i] /= samples.length;
  const pmf = new Array(numBins).fill(0).map((_, i) => poissonPMF(lambda, i + minVal));
  return {
    data: {
      labels: Array.from({ length: histogram.length }, (_, i) => String(i + minVal)),
      datasets: [
        { label: "Theoretical distribution", data: pmf, borderColor: "#FF6347", borderWidth: 2, fill: false, type: "line" as const },
        { label: "Histogram", data: histogram, backgroundColor: "#8C64B1", borderColor: "#8C64B1", borderWidth: 1, type: "bar" as const },
      ],
    },
    options: { scales: { x: { title: { display: true, text: "Value" } }, y: { beginAtZero: true, title: { display: true, text: "Frequency" } } }, plugins: { legend: { display: true } } },
  };
}

function generateBinomialChartData(trialsVal: number, probabilityVal: number) {
  const sampleSize = 1000; const n = +trialsVal > 0 ? +trialsVal : 1; const p = +probabilityVal || 0.5;
  function factorial(x: number): number { if (x <= 1) return 1; return x * factorial(x - 1); }
  function binomialPMF(nn: number, pp: number, k: number) { return (factorial(nn) / (factorial(k) * factorial(nn - k))) * Math.pow(pp, k) * Math.pow(1 - pp, nn - k); }
  const samples: number[] = [];
  for (let i = 0; i < sampleSize; i++) { let s = 0; for (let j = 0; j < n; j++) if (Math.random() < p) s++; samples.push(s); }
  const maxVal = Math.max(...samples); const minVal = Math.min(...samples); const numBins = maxVal - minVal + 1;
  const histogram = new Array(numBins).fill(0);
  samples.forEach((v) => histogram[v - minVal]++);
  for (let i = 0; i < histogram.length; i++) histogram[i] /= samples.length;
  const labels = Array.from({ length: numBins }, (_, i) => i + minVal);
  const pmf = labels.map((k) => binomialPMF(n, p, k));
  return {
    data: {
      labels: labels.map(String),
      datasets: [
        { label: "Theoretical distribution", data: pmf, borderColor: "#FF6347", borderWidth: 2, fill: false, type: "line" as const },
        { label: "Binomial", data: histogram, backgroundColor: "#8C64B1", borderColor: "#8C64B1", borderWidth: 1, type: "bar" as const },
      ],
    },
    options: { scales: { x: { title: { display: true, text: "Number of Successes" } }, y: { beginAtZero: true, title: { display: true, text: "Probability" } } }, plugins: { legend: { display: true } } },
  };
}

function generateLognormalChartData(meanVal: number, stDevVal: number) {
  const mean = +meanVal || 1; const stDev = +stDevVal || 1;
  const mu = Math.log(mean ** 2 / Math.sqrt(stDev ** 2 + mean ** 2));
  const sigma = Math.sqrt(Math.log(1 + stDev ** 2 / mean ** 2));
  function lognormalPDF(x: number) { return (1 / (x * sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-((Math.log(x) - mu) ** 2) / (2 * sigma ** 2)); }
  const labels: number[] = []; const data: number[] = [];
  for (let x = 1; x <= 200; x += 0.2) { const pdf = lognormalPDF(x); if (pdf > 0.001) { labels.push(x); data.push(pdf); } }
  return {
    data: {
      labels: labels.map((l) => l.toFixed(1)),
      datasets: [{ label: "Lognormal", data, backgroundColor: "rgba(140, 100, 177, 0.2)", borderColor: "#8C64B1", borderWidth: 1, type: "bar" as const }],
    },
    options: { scales: { x: { title: { display: true, text: "Valor" }, ticks: { maxTicksLimit: 10 } }, y: { title: { display: true, text: "Probability density" } } }, plugins: { legend: { display: true } } },
  };
}

function generateGeometricChartData(probabilityVal: number) {
  const p = +probabilityVal === 0 ? 0.1 : +probabilityVal; const size = 10000;
  const samples = Array.from({ length: size }, () => { let a = 1; while (Math.random() >= p) a++; return a; });
  const histData: Record<number, number> = {};
  samples.forEach((v) => { histData[v] = (histData[v] || 0) + 1; });
  const labels = Object.keys(histData).map((b) => parseInt(b)).sort((a, b) => a - b);
  const histogram = labels.map((k) => (histData[k] || 0) / size);
  const pmf = labels.map((k) => p * Math.pow(1 - p, k - 1));
  return {
    data: {
      labels: labels.map(String),
      datasets: [
        { label: "Geometric", data: pmf, borderColor: "#FF6347", borderWidth: 2, fill: false, type: "line" as const },
        { label: "Histogram", data: histogram, backgroundColor: "#8C64B1", borderColor: "#8C64B1", borderWidth: 1, type: "bar" as const },
      ],
    },
    options: { scales: { x: { title: { display: false } }, y: { title: { display: false } } }, plugins: { legend: { display: true } } },
  };
}

function generateWeibullChartData(formVal: number, scaleVal: number) {
  const k = +formVal || 1; const lambda = +scaleVal || 1; const sampleSize = 1000;
  const samples: number[] = [];
  for (let i = 0; i < sampleSize; i++) samples.push(lambda * Math.pow(-Math.log(1 - Math.random()), 1 / k));
  const binCount = 20; const maxSample = Math.max(...samples); const minSample = Math.min(...samples);
  const binWidth = (maxSample - minSample) / binCount;
  const bins = Array(binCount).fill(0);
  samples.forEach((s) => { bins[Math.min(Math.floor((s - minSample) / binWidth), binCount - 1)]++; });
  const hist = bins.map((c: number) => c / (samples.length * binWidth));
  const binEdges = Array.from({ length: binCount + 1 }, (_, i) => i * (maxSample / binCount));
  const binMids = binEdges.slice(0, -1).map((e, i) => (e + binEdges[i + 1]) / 2);
  function weibullPDF(x: number) { return (k / lambda) * Math.pow(x / lambda, k - 1) * Math.exp(-Math.pow(x / lambda, k)); }
  const pdfValues = binMids.map((x) => weibullPDF(x));
  return {
    data: {
      labels: binMids.map((m) => m.toFixed(2)),
      datasets: [
        { label: "Weibull", data: hist, backgroundColor: "#8C64B1", borderColor: "#8C64B1", borderWidth: 1, type: "bar" as const },
        { label: "Theoretical distribution", data: pdfValues, type: "line" as const, fill: false, borderColor: "#FF5733", borderWidth: 2 },
      ],
    },
    options: { scales: { x: { title: { display: true, text: "Valor" } }, y: { title: { display: true, text: "Densidad de Probabilidad" } } }, plugins: { legend: { display: true } } },
  };
}

function generateBetaChartData(alphaVal: number, betaVal: number) {
  const alpha = +alphaVal || 1; const beta = +betaVal || 1; const size = 1000;
  const samples = Array.from({ length: size }, () => Math.random() ** alpha * (1 - Math.random()) ** beta);
  const binCount = 50;
  const histogramData = Array.from({ length: binCount }, (_, i) => {
    const binStart = i / binCount; const binEnd = (i + 1) / binCount;
    return samples.filter((v) => v >= binStart && v < binEnd).length / size;
  });
  function betaPDF(x: number) { return Math.pow(x, alpha - 1) * Math.pow(1 - x, beta - 1); }
  const pdfLabels: string[] = []; const pdfData: number[] = [];
  for (let i = 0; i <= 1; i += 0.01) { pdfLabels.push(i.toFixed(2)); pdfData.push(betaPDF(i)); }
  return {
    data: {
      labels: pdfLabels,
      datasets: [
        { label: "Beta", data: pdfData, fill: false, backgroundColor: "#8C64B1", borderColor: "#8C64B1", borderWidth: 1, type: "bar" as const },
        { label: "Histograma", data: histogramData, backgroundColor: "rgba(255, 99, 132, 0.6)", borderWidth: 1, type: "bar" as const },
      ],
    },
    options: { scales: { x: { title: { display: false } }, y: { title: { display: true, text: "Densidad de probabilidad" } } }, plugins: { legend: { display: true } } },
  };
}

function generateHypergeometricChartData(populationVal: number, successVal: number, trialsVal: number) {
  const M = +populationVal || 10; const n = +successVal || 5; const N = +trialsVal || 5;
  function binomialCoefficient(nn: number, kk: number) { let c = 1; for (let x = nn - kk + 1; x <= nn; x++) c *= x; for (let x = 1; x <= kk; x++) c /= x; return c; }
  function hypergeometricPDF(k: number) { return (binomialCoefficient(n, k) * binomialCoefficient(M - n, N - k)) / binomialCoefficient(M, N); }
  const pdfData: number[] = [];
  for (let k = 0; k <= N; k++) pdfData.push(hypergeometricPDF(k));
  const bins = Array.from({ length: N + 1 }, (_, i) => String(i));
  return {
    data: {
      labels: bins,
      datasets: [
        { label: "Hypergeometric", data: pdfData, backgroundColor: "rgba(140, 100, 177, 0.6)", borderColor: "#8C64B1", borderWidth: 1, type: "bar" as const },
        { label: "Theoretical distribution", data: pdfData, borderColor: "#FF6347", backgroundColor: "#FF6347", borderWidth: 2, type: "line" as const, fill: false },
      ],
    },
    options: { scales: { x: { title: { display: true, text: "Valor" } }, y: { title: { display: true, text: "Densidad de probabilidad" }, beginAtZero: true } }, plugins: { legend: { display: true } } },
  };
}

/**
 * Get chart data for a distribution shape.
 */
export function getDistributionChartData(dist: DistributionShape): { data: ChartData<"bar" | "line">; options: ChartOptions } | null {
  switch (dist.name) {
    case "Normal": case "SyntaxError": return generateNormalChartData(+dist.mean, +dist.stDev);
    case "Uniforme": return generateUniformChartData(+dist.min, +dist.max);
    case "Exponencial": return generateExponentialChartData(+dist.rate);
    case "Triangular": return generateTriangularChartData(+dist.min, +dist.mode, +dist.max);
    case "Poisson": return generatePoissonChartData(+dist.lamda);
    case "Binominal": return generateBinomialChartData(+dist.trials, +dist.probability);
    case "Lognormal": return generateLognormalChartData(+dist.mean, +dist.stDev);
    case "Geometric": return generateGeometricChartData(+dist.probability);
    case "Weibull": return generateWeibullChartData(+dist.form, +dist.scale);
    case "Beta": return generateBetaChartData(+dist.alpha, +dist.beta);
    case "Hypergeometric": return generateHypergeometricChartData(+dist.population, +dist.success, +dist.trials);
    default: return null;
  }
}

// ============================================================
// Shared Components
// ============================================================

/**
 * Distribution parameter input.
 *     <input [(ngModel)]="value" class="form-control chart-inputs" />
 */
export function DistParam({ label, value, onChange }: { label: string; value: number | string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center rounded-lg overflow-hidden border flex-1 min-w-[120px]">
      <span className="px-2 py-1.5 bg-purple-50 text-xs font-medium whitespace-nowrap">{label}:</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (!/[0-9%.\-]/.test(e.key) && e.key !== "Backspace" && e.key !== "Tab" && e.key !== "ArrowLeft" && e.key !== "ArrowRight") e.preventDefault(); }}
        className="px-2 py-1.5 bg-purple-50 text-xs w-full outline-none"
      />
    </div>
  );
}

/**
 * Distribution parameter editor — renders the correct params for each distribution type.
 */
export function DistributionParams({ dist, onChange }: { dist: DistributionShape; onChange: (key: keyof DistributionShape, value: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {(dist.name === "Normal" || dist.name === "SyntaxError") && (
        <>
          <DistParam label="Mean" value={dist.mean} onChange={(v) => onChange("mean", v)} />
          <DistParam label="StDev" value={dist.stDev} onChange={(v) => onChange("stDev", v)} />
        </>
      )}
      {dist.name === "Uniforme" && (
        <>
          <DistParam label="Min" value={dist.min} onChange={(v) => onChange("min", v)} />
          <DistParam label="Max" value={dist.max} onChange={(v) => onChange("max", v)} />
        </>
      )}
      {dist.name === "Exponencial" && <DistParam label="Rate" value={dist.rate} onChange={(v) => onChange("rate", v)} />}
      {dist.name === "Triangular" && (
        <>
          <DistParam label="Min" value={dist.min} onChange={(v) => onChange("min", v)} />
          <DistParam label="Mode" value={dist.mode} onChange={(v) => onChange("mode", v)} />
          <DistParam label="Max" value={dist.max} onChange={(v) => onChange("max", v)} />
        </>
      )}
      {dist.name === "Poisson" && <DistParam label="Rate" value={dist.lamda} onChange={(v) => onChange("lamda", v)} />}
      {dist.name === "Binominal" && (
        <>
          <DistParam label="Probability" value={dist.probability} onChange={(v) => onChange("probability", v)} />
          <DistParam label="Trials" value={dist.trials} onChange={(v) => onChange("trials", v)} />
        </>
      )}
      {dist.name === "Lognormal" && (
        <>
          <DistParam label="Mean" value={dist.mean} onChange={(v) => onChange("mean", v)} />
          <DistParam label="StDev" value={dist.stDev} onChange={(v) => onChange("stDev", v)} />
        </>
      )}
      {dist.name === "Geometric" && <DistParam label="Probability" value={dist.probability} onChange={(v) => onChange("probability", v)} />}
      {dist.name === "Weibull" && (
        <>
          <DistParam label="Form" value={dist.form} onChange={(v) => onChange("form", v)} />
          <DistParam label="Scale" value={dist.scale} onChange={(v) => onChange("scale", v)} />
        </>
      )}
      {dist.name === "Beta" && (
        <>
          <DistParam label="Alpha" value={dist.alpha} onChange={(v) => onChange("alpha", v)} />
          <DistParam label="Beta" value={dist.beta} onChange={(v) => onChange("beta", v)} />
        </>
      )}
      {dist.name === "Hypergeometric" && (
        <>
          <DistParam label="Success" value={dist.success} onChange={(v) => onChange("success", v)} />
          <DistParam label="Trials" value={dist.trials} onChange={(v) => onChange("trials", v)} />
          <DistParam label="Population" value={dist.population} onChange={(v) => onChange("population", v)} />
        </>
      )}
    </div>
  );
}

/**
 * Full distribution chart preview with chart + parameter inputs.
 * Use chartKey prop to force re-render when params change.
 */
export function DistributionChartPreview({ dist, chartKey }: { dist: DistributionShape; chartKey: number }) {
  const chartResult = getDistributionChartData(dist);
  if (!chartResult) return null;
  return (
    <div className="mt-3">
      <Chart key={chartKey} type="bar" data={chartResult.data as any} options={chartResult.options as any} />
    </div>
  );
}
