import type { ExportRow } from '../../types/chart';
import * as XLSX from 'xlsx';

export function importCsv(file: File): Promise<ExportRow[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') {
          reject(new Error('FileReader did not produce a string result'));
          return;
        }
        const workbook = XLSX.read(text, { type: 'string' });
        if (!workbook.SheetNames.length) {
          reject(new Error('CSV contains no data'));
          return;
        }
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<ExportRow>(sheet);
        if (rows.length === 0) {
          reject(new Error('CSV file is empty or has no parseable rows'));
          return;
        }
        resolve(rows);
      } catch (err) {
        reject(err instanceof Error ? err : new Error(String(err)));
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}
