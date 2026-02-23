import React, { useState, useRef } from 'react';

export type Row = Record<string, string | number | boolean | null>;

const SAMPLE_DATA: Row[] = [
  { date: '2023-Q1', region: 'North', product: 'Widget A', revenue: 420, units: 85 },
  { date: '2023-Q1', region: 'South', product: 'Widget A', revenue: 310, units: 62 },
  { date: '2023-Q1', region: 'North', product: 'Widget B', revenue: 280, units: 55 },
  { date: '2023-Q1', region: 'South', product: 'Widget B', revenue: 190, units: 38 },
  { date: '2023-Q2', region: 'North', product: 'Widget A', revenue: 480, units: 96 },
  { date: '2023-Q2', region: 'South', product: 'Widget A', revenue: 350, units: 70 },
  { date: '2023-Q2', region: 'North', product: 'Widget B', revenue: 310, units: 62 },
  { date: '2023-Q2', region: 'South', product: 'Widget B', revenue: 220, units: 44 },
  { date: '2023-Q3', region: 'North', product: 'Widget A', revenue: 510, units: 102 },
  { date: '2023-Q3', region: 'South', product: 'Widget A', revenue: 390, units: 78 },
  { date: '2023-Q3', region: 'North', product: 'Widget B', revenue: 340, units: 68 },
  { date: '2023-Q3', region: 'South', product: 'Widget B', revenue: 250, units: 50 },
  { date: '2023-Q4', region: 'North', product: 'Widget A', revenue: 560, units: 112 },
  { date: '2023-Q4', region: 'South', product: 'Widget A', revenue: 430, units: 86 },
  { date: '2023-Q4', region: 'North', product: 'Widget B', revenue: 370, units: 74 },
  { date: '2023-Q4', region: 'South', product: 'Widget B', revenue: 280, units: 56 },
];

function parseInput(text: string): Row[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      if (arr.length > 0 && typeof arr[0] === 'object') return arr as Row[];
    } catch { /* fall through to CSV/TSV */ }
  }

  const lines = trimmed.split('\n').filter(l => l.trim());
  if (lines.length < 2) return [];

  const sep = lines[0].includes('\t') ? '\t' : ',';
  const headers = lines[0].split(sep).map(h => h.trim().replace(/^"|"$/g, ''));

  return lines.slice(1).map(line => {
    const vals = line.split(sep).map(v => v.trim().replace(/^"|"$/g, ''));
    const row: Row = {};
    headers.forEach((h, i) => {
      const v = vals[i] ?? '';
      const num = Number(v);
      row[h] = v !== '' && !isNaN(num) && v !== 'true' && v !== 'false' ? num : v;
    });
    return row;
  });
}

export function InputZone({
  onLoad,
  tokens,
}: {
  onLoad: (rows: Row[]) => void;
  tokens: Record<string, any>;
}) {
  const [text, setText] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  function handleLoad() {
    const rows = parseInput(text);
    if (rows.length > 0) onLoad(rows);
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = reader.result as string;
      const rows = parseInput(content);
      if (rows.length > 0) {
        setText(content);
        onLoad(rows);
      }
    };
    reader.readAsText(file);
  }

  function handleSample() {
    onLoad(SAMPLE_DATA);
    setText(JSON.stringify(SAMPLE_DATA, null, 2));
  }

  const btnBase: React.CSSProperties = {
    padding: '8px 16px', fontSize: 12, fontWeight: 600,
    fontFamily: tokens.fonts?.ui || 'Inter, sans-serif',
    border: 'none', borderRadius: 2, cursor: 'pointer',
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      flex: 1, gap: 16, padding: 32,
    }}>
      <div style={{ fontSize: 14, fontWeight: 600, color: tokens.colors?.textPrimary || '#1a1a1a', fontFamily: tokens.fonts?.ui || 'Inter, sans-serif' }}>
        Paste data (JSON, CSV, or TSV)
      </div>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder={'[\n  { "date": "2023-Q1", "region": "North", "revenue": 420 },\n  ...\n]'}
        style={{
          width: '100%', maxWidth: 600, height: 200, padding: 12, fontSize: 12,
          fontFamily: "'JetBrains Mono', monospace", lineHeight: 1.5,
          border: `1px solid ${tokens.colors?.border || '#e0e0e0'}`, borderRadius: 2,
          background: tokens.colors?.surface || '#fff', color: tokens.colors?.textPrimary || '#1a1a1a',
          resize: 'vertical', outline: 'none',
        }}
      />
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={handleLoad} style={{ ...btnBase, background: tokens.colors?.series?.blue || '#014d64', color: '#fff' }}>
          Load Data
        </button>
        <button onClick={() => fileRef.current?.click()} style={{ ...btnBase, background: tokens.colors?.border || '#e0e0e0', color: tokens.colors?.textPrimary || '#1a1a1a' }}>
          Upload File
        </button>
        <button onClick={handleSample} style={{ ...btnBase, background: 'transparent', color: tokens.colors?.series?.blue || '#014d64', border: `1px solid ${tokens.colors?.series?.blue || '#014d64'}` }}>
          Sample Data
        </button>
      </div>
      <input ref={fileRef} type="file" accept=".json,.csv,.tsv,.txt" onChange={handleFile} style={{ display: 'none' }} />
      <div style={{ fontSize: 11, color: tokens.colors?.textMuted || '#888', fontFamily: tokens.fonts?.ui || 'Inter, sans-serif' }}>
        Supports JSON arrays, CSV, and TSV formats
      </div>
    </div>
  );
}
