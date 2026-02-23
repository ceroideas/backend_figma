import { useState, useCallback } from 'react';
import type { ExportRow } from '@core/types/chart';
import { importXls, importJson, importCsv } from '@core/export';
import { trackFileUpload } from '../lib/analytics';

export interface AttachedFile {
  file: File;
  name: string;
  rows: ExportRow[];
  status: 'parsing' | 'ready' | 'error';
  error?: string;
}

const ALLOWED_EXTENSIONS = ['.xlsx', '.xls', '.csv', '.json', '.tsv', '.txt'];
const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

function getExtension(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot >= 0 ? name.slice(dot).toLowerCase() : '';
}

function parseTsv(text: string): ExportRow[] {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const sep = lines[0].includes('\t') ? '\t' : ',';
  const headers = lines[0].split(sep).map(h => h.trim());
  const rows: ExportRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const vals = lines[i].split(sep);
    const row: ExportRow = {};
    headers.forEach((h, j) => {
      const v = (vals[j] ?? '').trim();
      const n = Number(v);
      row[h] = v !== '' && !isNaN(n) ? n : v;
    });
    rows.push(row);
  }
  return rows;
}

async function parseTextFile(file: File): Promise<ExportRow[]> {
  const text = await file.text();
  const rows = parseTsv(text);
  if (rows.length === 0) {
    throw new Error('Could not parse any rows from file');
  }
  return rows;
}

function getParser(ext: string): (file: File) => Promise<ExportRow[]> {
  switch (ext) {
    case '.xlsx':
    case '.xls':
      return importXls;
    case '.json':
      return importJson;
    case '.csv':
      return importCsv;
    case '.tsv':
    case '.txt':
      return parseTextFile;
    default:
      throw new Error(`Unsupported file type: ${ext}`);
  }
}

export function useFileUpload() {
  const [files, setFiles] = useState<AttachedFile[]>([]);
  const [error, setError] = useState<string | null>(null);

  const parsing = files.some(f => f.status === 'parsing');

  const addFiles = useCallback(async (fileList: FileList | File[]) => {
    setError(null);
    const incoming = Array.from(fileList);

    for (const file of incoming) {
      const ext = getExtension(file.name);
      if (!ALLOWED_EXTENSIONS.includes(ext)) {
        setError(`Unsupported file type: ${ext}. Accepted: ${ALLOWED_EXTENSIONS.join(', ')}`);
        continue;
      }
      if (file.size > MAX_SIZE) {
        setError(`File "${file.name}" exceeds 10 MB limit`);
        continue;
      }

      const placeholder: AttachedFile = { file, name: file.name, rows: [], status: 'parsing' };
      setFiles(prev => [...prev, placeholder]);

      try {
        const parser = getParser(ext);
        const rows = await parser(file);
        trackFileUpload(ext, rows.length);
        setFiles(prev =>
          prev.map(f => f.file === file ? { ...f, rows, status: 'ready' as const } : f),
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Parse error';
        setFiles(prev =>
          prev.map(f => f.file === file ? { ...f, status: 'error' as const, error: msg } : f),
        );
      }
    }
  }, []);

  const removeFile = useCallback((index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  }, []);

  const clearAll = useCallback(() => {
    setFiles([]);
    setError(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return { files, addFiles, removeFile, clearAll, parsing, error, clearError };
}
