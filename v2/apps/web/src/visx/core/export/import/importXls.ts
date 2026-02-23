import type { ExportRow } from '../../types/chart';
import * as XLSX from 'xlsx';

export function importXls(file: File): Promise<ExportRow[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const rawResult = e.target?.result;
        if (!(rawResult instanceof ArrayBuffer)) {
          reject(new Error('FileReader did not produce an ArrayBuffer'));
          return;
        }
        const data = new Uint8Array(rawResult);
        const workbook = XLSX.read(data, { type: 'array' });
        if (!workbook.SheetNames.length) {
          reject(new Error('Workbook contains no sheets'));
          return;
        }
        const firstSheet = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheet];
        const MAX_XLS_ROWS = 50_000;
        const rows = XLSX.utils.sheet_to_json<ExportRow>(worksheet);
        if (rows.length > MAX_XLS_ROWS) {
          reject(new Error(`Excel file has too many rows (${rows.length.toLocaleString()}). Maximum is ${MAX_XLS_ROWS.toLocaleString()}.`));
          return;
        }
        resolve(rows);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}
