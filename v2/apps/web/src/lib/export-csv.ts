export function exportToCsv(csvData: Record<string, number>[], simulationName?: string) {
  if (!csvData?.length) return;
  const headers = Object.keys(csvData[0]);
  const rows = csvData.map((row) =>
    headers.map((h) => parseFloat(String(row[h] ?? 0)).toFixed(2)).join(";")
  );
  const csv = ["Valores;" + headers.join(";"), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const datePart = new Date().toISOString().slice(0, 10);
  a.download = `${simulationName || "simulation"}-${datePart}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
