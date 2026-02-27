/**
 * Evidence Pack Export — governance-grade PDF artifact.
 *
 * Assembles a comprehensive PDF containing model documentation,
 * assumptions, run configuration, results, and analysis.
 */

import jsPDF from "jspdf";
import type { RiskMetrics } from "@ztris/shared";

export interface EvidencePackOptions {
  // Project
  projectName: string;
  projectSlug: string;

  // Simulation
  simulationName: string;
  simulationId: string;
  steps: number;
  sceneryName: string;
  year: string;
  samplingMethod?: string;
  modelHash?: string;
  seed?: string;

  // Results
  riskMetrics: RiskMetrics;
  samples: number[];

  // Chart images (data URLs)
  histogramImage?: string;
  tornadoImage?: string;
  correlationImage?: string;

  // Optional sections
  assumptions?: Array<{
    nodeName: string;
    distribution: string;
    source?: string;
    owner?: string;
    fitMethod?: string;
    notes?: string;
  }>;
  changeLogEntries?: Array<{
    date: string;
    user: string;
    action: string;
    field?: string;
    oldValue?: string;
    newValue?: string;
  }>;

  // Section toggles
  includeSections?: {
    assumptions?: boolean;
    configuration?: boolean;
    results?: boolean;
    sensitivity?: boolean;
    correlation?: boolean;
    changelog?: boolean;
  };
}

const fmt = (v: number) =>
  v.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export async function exportEvidencePack(options: EvidencePackOptions): Promise<void> {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 15;
  const contentW = pageW - 2 * margin;
  let y = margin;

  const sections = options.includeSections ?? {
    assumptions: true,
    configuration: true,
    results: true,
    sensitivity: true,
    correlation: true,
    changelog: true,
  };

  // --- Title page ---
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("Evidence Pack", margin, y + 20);

  doc.setFontSize(14);
  doc.setFont("helvetica", "normal");
  doc.text(options.projectName, margin, y + 32);

  doc.setFontSize(10);
  doc.setTextColor(120);
  doc.text(`Simulation: ${options.simulationName}`, margin, y + 42);
  doc.text(`Generated: ${new Date().toISOString().slice(0, 10)}`, margin, y + 48);
  if (options.modelHash) {
    doc.text(`Model Hash: ${options.modelHash}`, margin, y + 54);
  }
  if (options.seed) {
    doc.text(`Seed: ${options.seed}`, margin, y + 60);
  }
  doc.setTextColor(0);

  // --- Configuration section ---
  if (sections.configuration) {
    doc.addPage();
    y = margin;
    y = addSectionTitle(doc, "Run Configuration", margin, y);

    const configRows = [
      ["Steps", String(options.steps)],
      ["Scenario", options.sceneryName],
      ["Year", options.year],
      ["Sampling", options.samplingMethod ?? "Monte Carlo"],
      ...(options.modelHash ? [["Model Hash", options.modelHash]] : []),
      ...(options.seed ? [["Seed", options.seed]] : []),
    ];

    y = addTable(doc, configRows, margin, y, contentW);
  }

  // --- Assumptions section ---
  if (sections.assumptions && options.assumptions?.length) {
    y += 10;
    if (y > 240) { doc.addPage(); y = margin; }
    y = addSectionTitle(doc, "Model Assumptions", margin, y);

    for (const a of options.assumptions) {
      if (y > 260) { doc.addPage(); y = margin; }
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.text(a.nodeName, margin, y);
      y += 4;
      doc.setFont("helvetica", "normal");
      doc.text(`Distribution: ${a.distribution}`, margin + 2, y);
      y += 3.5;
      if (a.source) { doc.text(`Source: ${a.source}`, margin + 2, y); y += 3.5; }
      if (a.owner) { doc.text(`Owner: ${a.owner}`, margin + 2, y); y += 3.5; }
      if (a.fitMethod) { doc.text(`Fit Method: ${a.fitMethod}`, margin + 2, y); y += 3.5; }
      if (a.notes) { doc.text(`Notes: ${a.notes}`, margin + 2, y); y += 3.5; }
      y += 3;
    }
  }

  // --- Results section ---
  if (sections.results) {
    doc.addPage();
    y = margin;
    y = addSectionTitle(doc, "Simulation Results", margin, y);

    const m = options.riskMetrics;
    const statsRows = [
      ["Mean", `€${fmt(m.mean)}`],
      ["Median", `€${fmt(m.median)}`],
      ["Std Dev", `€${fmt(m.stdDev)}`],
      ["Skewness", m.skewness.toFixed(3)],
      ["Kurtosis", m.kurtosis.toFixed(3)],
      ["Min", `€${fmt(m.min)}`],
      ["Max", `€${fmt(m.max)}`],
      ["VaR (5%)", `€${fmt(m.var5)}`],
      ["CVaR (5%)", `€${fmt(m.cvar5)}`],
      ["VaR (1%)", `€${fmt(m.var1)}`],
      ["CVaR (1%)", `€${fmt(m.cvar1)}`],
    ];

    y = addTable(doc, statsRows, margin, y, contentW);

    // Percentile table
    y += 8;
    y = addSectionTitle(doc, "Percentile Table", margin, y);
    const pRows = [
      ["P1", `€${fmt(m.p1)}`],
      ["P5", `€${fmt(m.p5)}`],
      ["P10", `€${fmt(m.p10)}`],
      ["P25", `€${fmt(m.p25)}`],
      ["P50 (Median)", `€${fmt(m.median)}`],
      ["P75", `€${fmt(m.p75)}`],
      ["P90", `€${fmt(m.p90)}`],
      ["P95", `€${fmt(m.p95)}`],
      ["P99", `€${fmt(m.p99)}`],
    ];
    y = addTable(doc, pRows, margin, y, contentW);

    // Histogram image
    if (options.histogramImage) {
      y += 10;
      if (y > 160) { doc.addPage(); y = margin; }
      try {
        doc.addImage(options.histogramImage, "PNG", margin, y, contentW, 80);
        y += 85;
      } catch { /* skip if image fails */ }
    }
  }

  // --- Sensitivity (tornado) ---
  if (sections.sensitivity && options.tornadoImage) {
    doc.addPage();
    y = margin;
    y = addSectionTitle(doc, "Sensitivity Analysis", margin, y);
    try {
      doc.addImage(options.tornadoImage, "PNG", margin, y, contentW, 80);
    } catch { /* skip */ }
  }

  // --- Correlation ---
  if (sections.correlation && options.correlationImage) {
    doc.addPage();
    y = margin;
    y = addSectionTitle(doc, "Correlation Analysis", margin, y);
    try {
      doc.addImage(options.correlationImage, "PNG", margin, y, contentW, 80);
    } catch { /* skip */ }
  }

  // --- Change Log ---
  if (sections.changelog && options.changeLogEntries?.length) {
    doc.addPage();
    y = margin;
    y = addSectionTitle(doc, "Change Log", margin, y);

    doc.setFontSize(8);
    for (const entry of options.changeLogEntries.slice(0, 50)) {
      if (y > 270) { doc.addPage(); y = margin; }
      doc.setFont("helvetica", "bold");
      doc.text(`${entry.date} — ${entry.user}`, margin, y);
      y += 3.5;
      doc.setFont("helvetica", "normal");
      doc.text(`${entry.action}${entry.field ? ` (${entry.field})` : ""}`, margin + 2, y);
      y += 3.5;
      if (entry.oldValue && entry.newValue) {
        doc.text(`${entry.oldValue} → ${entry.newValue}`, margin + 4, y);
        y += 3.5;
      }
      y += 2;
    }
  }

  // --- Footer on each page ---
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(150);
    doc.text(
      `Evidence Pack — ${options.projectName} — Page ${i}/${totalPages}`,
      margin,
      doc.internal.pageSize.getHeight() - 8
    );
    doc.setTextColor(0);
  }

  doc.save(`evidence-pack-${options.projectSlug}-${Date.now()}.pdf`);
}

function addSectionTitle(doc: jsPDF, title: string, x: number, y: number): number {
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text(title, x, y);
  doc.setDrawColor(200);
  doc.line(x, y + 2, x + 80, y + 2);
  return y + 8;
}

function addTable(doc: jsPDF, rows: string[][], x: number, y: number, w: number): number {
  doc.setFontSize(9);
  const colW = w / 2;

  for (const [label, value] of rows) {
    if (y > 275) { doc.addPage(); y = 15; }
    doc.setFont("helvetica", "normal");
    doc.setTextColor(80);
    doc.text(label, x, y);
    doc.setTextColor(0);
    doc.setFont("helvetica", "bold");
    doc.text(value, x + colW, y);
    y += 5;
  }

  return y;
}
