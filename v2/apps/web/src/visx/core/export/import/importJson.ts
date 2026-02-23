import type { ExportRow } from '../../types/chart';

export function importJson(file: File): Promise<ExportRow[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const result = e.target?.result;
        if (typeof result !== 'string') {
          reject(new Error('FileReader did not produce a string result'));
          return;
        }
        const text = result;
        const parsed = JSON.parse(text);

        // Accept array of objects
        if (!Array.isArray(parsed)) {
          reject(new Error('JSON must be an array of objects'));
          return;
        }

        const rows: ExportRow[] = parsed.map((item: Record<string, unknown>) => {
          const row: ExportRow = {};
          for (const [key, value] of Object.entries(item)) {
            if (typeof value === 'string' || typeof value === 'number') {
              row[key] = value;
            } else if (value === null || value === undefined) {
              row[key] = '';
            } else if (typeof value === 'boolean') {
              row[key] = String(value);
            } else if (typeof value === 'object') {
              row[key] = JSON.stringify(value);
            } else {
              row[key] = String(value);
            }
          }
          return row;
        });

        resolve(rows);
      } catch (err) {
        reject(err instanceof SyntaxError
          ? new Error(`Invalid JSON in "${file.name}": ${err.message}`)
          : err);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}
