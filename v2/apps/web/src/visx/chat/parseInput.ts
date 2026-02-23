import type {
  DataPoint,
  DataShape,
  ComparisonIntent,
  ParsedInput,
  FlowDataPoint,
  RangeDataPoint,
  MatrixDataPoint,
} from './types';

// Re-export for backward compatibility
export type { DataPoint } from './types';
export type { ParsedInput } from './types';

const MONTH_NAMES = [
  'jan','feb','mar','apr','may','jun',
  'jul','aug','sep','oct','nov','dec',
  'january','february','march','april','may','june',
  'july','august','september','october','november','december',
];

const QUARTER_NAMES = ['q1','q2','q3','q4'];

const INTENT_PATTERNS: Array<{ pattern: RegExp; intent: ComparisonIntent }> = [
  { pattern: /\b(compare|vs\.?|versus|difference|contrast)\b/i, intent: 'compare' },
  { pattern: /\b(trend|over time|growth|change|forecast|timeline|monthly|yearly|weekly)\b/i, intent: 'trend' },
  { pattern: /\b(breakdown|share|proportion|percentage|part of|split|composition)\b/i, intent: 'composition' },
  { pattern: /\b(distribution|spread|histogram|frequency|bell curve)\b/i, intent: 'distribution' },
  { pattern: /\b(correlation|relationship|scatter|regression|r-squared)\b/i, intent: 'relationship' },
  { pattern: /\b(rank|top|best|worst|leaderboard|biggest|smallest|most|least)\b/i, intent: 'ranking' },
  { pattern: /\b(flow|from\s+\w+\s+to|transition|sankey|funnel|pipeline|conversion)\b/i, intent: 'flow' },
  { pattern: /\b(map|geographic|location|region|country|city|spatial)\b/i, intent: 'geospatial' },
  { pattern: /\b(progress|goal|target|kpi|gauge|achievement|milestone)\b/i, intent: 'progress' },
  { pattern: /\b(deviation|variance|anomaly|outlier|diverge|above|below|surplus|deficit)\b/i, intent: 'deviation' },
];

function isTimeLike(label: string): boolean {
  const l = label.toLowerCase().trim();
  return (
    MONTH_NAMES.includes(l) ||
    QUARTER_NAMES.includes(l) ||
    /^\d{4}$/.test(l) ||
    /^\d{1,2}\/\d{1,2}/.test(l) ||
    /^(week|wk|w)\s?\d+$/i.test(l) ||
    /^(day|d)\s?\d+$/i.test(l) ||
    /^(year|yr)\s?\d+$/i.test(l) ||
    /^\d{4}[-/]\d{2}([-/]\d{2})?$/.test(l)
  );
}

function parseNum(s: string): number {
  return parseFloat(s.replace(/,/g, '').replace(/\s/g, ''));
}

function extractKeywords(input: string): { keywords: string[]; intent: ComparisonIntent | null } {
  const keywords: string[] = [];
  let intent: ComparisonIntent | null = null;

  for (const { pattern, intent: detectedIntent } of INTENT_PATTERNS) {
    const match = input.match(pattern);
    if (match) {
      keywords.push(match[0].toLowerCase());
      if (!intent) intent = detectedIntent;
    }
  }

  return { keywords, intent };
}

/** Strip natural language prefix before data, e.g. "show me the trend of Jan: 10, Feb: 25" */
function stripPrefix(input: string): string {
  // Remove common prefixes like "show me", "plot", "chart", "visualize", etc.
  const prefixed = input.replace(
    /^(?:(?:show|plot|chart|visualize|display|draw|make|create|graph)\s+(?:me\s+)?(?:a\s+|the\s+)?(?:trend|comparison|breakdown|distribution|ranking|flow)?\s*(?:of|for|with|from|:)?\s*)/i,
    '',
  );
  return prefixed.trim() || input.trim();
}

export function parseInput(input: string): ParsedInput | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const { keywords, intent } = extractKeywords(trimmed);
  const dataText = stripPrefix(trimmed);

  // Try flow data: "A → B: 100, B → C: 50" or "A to B 100"
  const flowResult = tryFlowData(dataText);
  if (flowResult) return { ...flowResult, keywords, intent: intent ?? 'flow' };

  // Try range data: "Task A: 3-7, Task B: 5-12"
  const rangeResult = tryRangeData(dataText);
  if (rangeResult) return { ...rangeResult, keywords, intent: intent ?? 'progress' };

  // Try matrix data: "A,B: 0.8; A,C: 0.3"
  const matrixResult = tryMatrixData(dataText);
  if (matrixResult) return { ...matrixResult, keywords, intent: intent ?? 'relationship' };

  // Try multi-series: "Series A: 10, 20, 30 | Series B: 15, 25, 35"
  const multiResult = tryMultiSeries(dataText);
  if (multiResult) return { ...multiResult, keywords, intent };

  // Try hierarchical: "CEO > VP > Manager"
  const hierResult = tryHierarchical(dataText);
  if (hierResult) return { ...hierResult, keywords, intent: intent ?? 'composition' };

  // Try standard label-value pairs
  const labelResult = tryLabelValuePairs(dataText);
  if (labelResult) return { ...labelResult, keywords, intent };

  // Try plain numbers
  const plainResult = tryPlainNumbers(dataText);
  if (plainResult) return { ...plainResult, keywords, intent };

  return null;
}

/* ── Flow data: "A → B: 100, B → C: 50" ──────────────────── */
function tryFlowData(input: string): Omit<ParsedInput, 'keywords' | 'intent'> | null {
  // Match patterns: "A → B: 100" or "A -> B: 100" or "A to B 100"
  const segments = input.split(/[,;\n]/).map(s => s.trim()).filter(Boolean);
  const flowData: FlowDataPoint[] = [];

  for (const seg of segments) {
    const match = seg.match(
      /^(.+?)\s*(?:→|->|to)\s+(.+?)\s*[:=]?\s*([\d,.]+)\s*$/i,
    );
    if (!match) return null;
    flowData.push({
      source: match[1].trim(),
      target: match[2].trim(),
      value: parseNum(match[3]),
    });
  }

  if (flowData.length < 2) return null;

  // Convert to DataPoint for basic rendering fallback
  const data: DataPoint[] = flowData.map(f => ({
    label: `${f.source}→${f.target}`,
    value: f.value,
  }));

  return {
    shape: 'flow',
    data,
    seriesCount: 1,
    itemCount: flowData.length,
    hasNegatives: false,
    sumToHundred: false,
    hasTimeLabels: false,
    flowData,
  };
}

/* ── Range data: "Task A: 3-7, Task B: 5-12" ─────────────── */
function tryRangeData(input: string): Omit<ParsedInput, 'keywords' | 'intent'> | null {
  const segments = input.split(/[,;\n]/).map(s => s.trim()).filter(Boolean);
  const rangeData: RangeDataPoint[] = [];

  for (const seg of segments) {
    const match = seg.match(/^(.+?)\s*[:=]\s*([\d,.]+)\s*[-–]\s*([\d,.]+)\s*$/);
    if (!match) return null;
    rangeData.push({
      label: match[1].trim(),
      min: parseNum(match[2]),
      max: parseNum(match[3]),
    });
  }

  if (rangeData.length < 2) return null;

  const data: DataPoint[] = rangeData.map(r => ({
    label: r.label,
    value: r.max - r.min,
  }));

  return {
    shape: 'range',
    data,
    seriesCount: 1,
    itemCount: rangeData.length,
    hasNegatives: false,
    sumToHundred: false,
    hasTimeLabels: false,
    rangeData,
  };
}

/* ── Matrix data: "A,B: 0.8; A,C: 0.3" ───────────────────── */
function tryMatrixData(input: string): Omit<ParsedInput, 'keywords' | 'intent'> | null {
  const segments = input.split(/[;\n]/).map(s => s.trim()).filter(Boolean);
  const matrixData: MatrixDataPoint[] = [];

  for (const seg of segments) {
    const match = seg.match(/^(.+?)\s*,\s*(.+?)\s*[:=]\s*([-\d,.]+)\s*$/);
    if (!match) return null;
    matrixData.push({
      row: match[1].trim(),
      col: match[2].trim(),
      value: parseNum(match[3]),
    });
  }

  if (matrixData.length < 3) return null;

  const data: DataPoint[] = matrixData.map(m => ({
    label: `${m.row},${m.col}`,
    value: m.value,
  }));

  return {
    shape: 'matrix',
    data,
    seriesCount: 1,
    itemCount: matrixData.length,
    hasNegatives: data.some(d => d.value < 0),
    sumToHundred: false,
    hasTimeLabels: false,
    matrixData,
  };
}

/* ── Multi-series: "Series A: 10, 20, 30 | Series B: 15, 25, 35" ── */
function tryMultiSeries(input: string): Omit<ParsedInput, 'keywords' | 'intent'> | null {
  // Split by pipe or semicolon for series separation
  const seriesParts = input.split(/\|/).map(s => s.trim()).filter(Boolean);
  if (seriesParts.length < 2) return null;

  const series: Record<string, DataPoint[]> = {};
  let totalItems = 0;

  for (const part of seriesParts) {
    // "Series A: 10, 20, 30" or "Revenue: 10 20 30"
    const headerMatch = part.match(/^(.+?)\s*[:=]\s*(.+)$/);
    if (!headerMatch) return null;

    const seriesName = headerMatch[1].trim();
    const valuesStr = headerMatch[2].trim();
    const values = valuesStr.split(/[\s,]+/).map(s => s.trim()).filter(Boolean);

    const points: DataPoint[] = [];
    for (const v of values) {
      const num = parseFloat(v.replace(/,/g, ''));
      if (isNaN(num)) return null;
      points.push({ label: String(points.length + 1), value: num });
    }

    if (points.length < 2) return null;
    series[seriesName] = points;
    totalItems += points.length;
  }

  const allPoints = Object.values(series).flat();

  return {
    shape: 'multi-series',
    data: allPoints,
    seriesCount: Object.keys(series).length,
    itemCount: totalItems,
    hasNegatives: allPoints.some(d => d.value < 0),
    sumToHundred: false,
    hasTimeLabels: false,
    series,
  };
}

/* ── Hierarchical: "CEO > VP > Manager" ────────────────────── */
function tryHierarchical(input: string): Omit<ParsedInput, 'keywords' | 'intent'> | null {
  // Match "A > B > C" pattern
  if (!input.includes('>')) return null;

  const items = input.split('>').map(s => s.trim()).filter(Boolean);
  if (items.length < 2) return null;

  const data: DataPoint[] = items.map((item, i) => ({
    label: item,
    value: items.length - i,
  }));

  return {
    shape: 'hierarchical',
    data,
    seriesCount: 1,
    itemCount: items.length,
    hasNegatives: false,
    sumToHundred: false,
    hasTimeLabels: false,
  };
}

/* ── Label-value pairs: "Sales: 100, Marketing: 250" ──────── */
function tryLabelValuePairs(input: string): Omit<ParsedInput, 'keywords' | 'intent'> | null {
  const segments = input.split(/[,;\n]|(?:\band\b)/i).map(s => s.trim()).filter(Boolean);
  if (segments.length < 2) return null;

  const points: DataPoint[] = [];
  let hasPercent = false;
  let hasTimeLabel = false;
  let hasNegatives = false;

  for (const seg of segments) {
    const parsed = parseSegment(seg);
    if (!parsed) return null;
    points.push(parsed.point);
    if (parsed.isPercent) hasPercent = true;
    if (isTimeLike(parsed.point.label)) hasTimeLabel = true;
    if (parsed.point.value < 0) hasNegatives = true;
  }

  if (points.length < 2) return null;

  const sum = points.reduce((s, p) => s + p.value, 0);
  const sumToHundred = hasPercent && sum >= 90 && sum <= 110;

  let shape: DataShape;
  if (hasPercent) {
    shape = 'proportions';
  } else if (hasTimeLabel) {
    shape = 'timeseries';
  } else {
    // Check if values suggest ranking (sorted descending or ascending)
    const sorted = [...points].sort((a, b) => b.value - a.value);
    const isRanked = points.every((p, i) => p.label === sorted[i].label);
    shape = isRanked && points.length >= 3 ? 'ranking' : 'categorical';
  }

  return {
    shape,
    data: points,
    seriesCount: 1,
    itemCount: points.length,
    hasNegatives,
    sumToHundred,
    hasTimeLabels: hasTimeLabel,
  };
}

interface SegmentResult {
  point: DataPoint;
  isPercent: boolean;
}

function parseSegment(seg: string): SegmentResult | null {
  // "Label: 123" or "Label: -123" or "Label: 123%"
  const colonMatch = seg.match(/^(.+?)\s*[:=]\s*(-?[\d,.]+)\s*%?\s*$/);
  if (colonMatch) {
    return {
      point: { label: colonMatch[1].trim(), value: parseNum(colonMatch[2]) },
      isPercent: seg.includes('%'),
    };
  }

  // "Label 123" or "Label 123%"
  const spaceMatch = seg.match(/^([a-zA-Z][\w\s]*?)\s+(-?[\d,.]+)\s*%?\s*$/);
  if (spaceMatch) {
    return {
      point: { label: spaceMatch[1].trim(), value: parseNum(spaceMatch[2]) },
      isPercent: seg.includes('%'),
    };
  }

  // "123 Label"
  const reverseMatch = seg.match(/^(-?[\d,.]+)\s*%?\s+([a-zA-Z][\w\s]*?)$/);
  if (reverseMatch) {
    return {
      point: { label: reverseMatch[2].trim(), value: parseNum(reverseMatch[1]) },
      isPercent: seg.includes('%'),
    };
  }

  return null;
}

/* ── Plain numbers: "10 20 30 40 50" ───────────────────────── */
function tryPlainNumbers(input: string): Omit<ParsedInput, 'keywords' | 'intent'> | null {
  const nums = input.split(/[\s,]+/).map(s => s.trim()).filter(Boolean);
  const values: number[] = [];

  for (const n of nums) {
    const cleaned = n.replace(/%$/, '');
    const val = parseFloat(cleaned);
    if (isNaN(val)) return null;
    values.push(val);
  }

  if (values.length < 2) return null;

  const hasPercent = input.includes('%');
  const data = values.map((v, i) => ({ label: String(i + 1), value: v }));
  const hasNegatives = values.some(v => v < 0);

  const shape: DataShape = hasPercent ? 'proportions' : 'distribution';

  return {
    shape,
    data,
    seriesCount: 1,
    itemCount: values.length,
    hasNegatives,
    sumToHundred: hasPercent && Math.abs(values.reduce((s, v) => s + v, 0) - 100) <= 10,
    hasTimeLabels: false,
  };
}
