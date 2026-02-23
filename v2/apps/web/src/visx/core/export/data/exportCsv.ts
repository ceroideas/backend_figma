import type { ExportRow } from '../../types/chart';

/** RFC 4180 compliant CSV value escaping. */
function escapeCsvValue(val: unknown): string {
  const str = String(val ?? '');
  if (/[,"\r\n]/.test(str)) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

export function exportCsv(data: ExportRow[], filename: string) {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.map(escapeCsvValue).join(','),
    ...data.map((row) =>
      headers.map((h) => escapeCsvValue(row[h])).join(','),
    ),
  ];

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}
