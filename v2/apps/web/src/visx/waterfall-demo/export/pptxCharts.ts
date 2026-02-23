/**
 * SVG chart rasterization for PPTX export.
 * Pure functions that generate SVG XML strings (no React/DOM dependency)
 * and rasterize them to base64 PNG for embedding in slides.
 */

// ---------------------------------------------------------------------------
// Theme colors interface for SVG generation
// ---------------------------------------------------------------------------

export interface ChartColors {
  bg: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  font: string;
}

/** Convert a target point-size to SVG pixels for a given SVG/placement pairing.
 *  E.g. 8pt text in a 400px SVG placed at 4.5" → ~10px */
function ptToPx(pt: number, svgPx: number, placementInches: number): number {
  return pt * svgPx / (placementInches * 72);
}

// ---------------------------------------------------------------------------
// SVG → PNG rasterization (canvas-based)
// ---------------------------------------------------------------------------

export function rasterizeSvg(
  svgString: string,
  width: number,
  height: number,
  scale = 2,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext('2d')!;
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to rasterize SVG'));
    };
    img.src = url;
  });
}

// ---------------------------------------------------------------------------
// Radar chart SVG generator
// ---------------------------------------------------------------------------

function hexToRgba(hex: string, alpha: number): string {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function renderRadarSvg(
  labels: string[],
  values: number[],
  maxValue: number,
  color: string,
  size: number,
  colors: ChartColors,
  placementWidth = 4.5,
): string {
  const px = (pt: number) => ptToPx(pt, size, placementWidth);
  const labelFont = Math.round(px(8));
  const dotR = Math.max(2, Math.round(px(2.2)));
  const labelMargin = Math.round(px(20));

  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - labelMargin;
  const n = labels.length;
  const angleStep = (2 * Math.PI) / n;

  const toPoint = (i: number, v: number) => {
    const angle = angleStep * i - Math.PI / 2;
    const r = (v / maxValue) * radius;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const gridLevels = [0.25, 0.5, 0.75, 1.0];
  const dataPoints = values.map((v, i) => toPoint(i, v));
  const pathData =
    dataPoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ') + 'Z';

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" style="background:${colors.surface}">`;

  // Grid rings
  for (const level of gridLevels) {
    const pts = labels.map((_, i) => toPoint(i, maxValue * level));
    const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ') + 'Z';
    svg += `<path d="${d}" fill="none" stroke="${colors.border}" stroke-width="0.5" opacity="0.6"/>`;
  }

  // Axis lines
  for (let i = 0; i < n; i++) {
    const p = toPoint(i, maxValue);
    svg += `<line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(2)}" y2="${p.y.toFixed(2)}" stroke="${colors.border}" stroke-width="0.5" opacity="0.4"/>`;
  }

  // Data polygon
  svg += `<path d="${pathData}" fill="${hexToRgba(color, 0.15)}" stroke="${color}" stroke-width="1.5"/>`;

  // Data points
  for (const p of dataPoints) {
    svg += `<circle cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="${dotR}" fill="${color}"/>`;
  }

  // Labels
  for (let i = 0; i < n; i++) {
    const p = toPoint(i, maxValue + 2.5);
    const angle = angleStep * i - Math.PI / 2;
    const textAnchor =
      Math.abs(Math.cos(angle)) < 0.1 ? 'middle' : Math.cos(angle) > 0 ? 'start' : 'end';
    const dy = Math.sin(angle) > 0.3 ? Math.round(px(7)) : Math.sin(angle) < -0.3 ? Math.round(-px(1.5)) : Math.round(px(3));
    svg += `<text x="${p.x.toFixed(2)}" y="${(p.y + dy).toFixed(2)}" text-anchor="${textAnchor}" font-size="${labelFont}" font-family="${colors.font}" fill="${colors.textMuted}" font-weight="500">${escapeXml(labels[i])}</text>`;
  }

  svg += '</svg>';
  return svg;
}

// ---------------------------------------------------------------------------
// Donut chart SVG generator
// ---------------------------------------------------------------------------

export function renderDonutSvg(
  items: { label: string; value: number }[],
  size: number,
  itemColors: string[],
  colors: ChartColors,
  placementWidth = 4,
): string {
  const px = (pt: number) => ptToPx(pt, size, placementWidth);
  const centerFont = Math.round(px(13));
  const subFont = Math.round(px(8));

  const cx = size / 2;
  const cy = size / 2;
  const outerR = size / 2 - 4;
  const innerR = outerR * 0.55;
  const total = items.reduce((s, d) => s + d.value, 0);

  if (total === 0) return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"/>`;

  let startAngle = -Math.PI / 2;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" style="background:${colors.surface}">`;

  for (let i = 0; i < items.length; i++) {
    const sweep = (items[i].value / total) * Math.PI * 2;
    const endAngle = startAngle + sweep;
    const largeArc = sweep > Math.PI ? 1 : 0;

    const outerStart = { x: cx + outerR * Math.cos(startAngle), y: cy + outerR * Math.sin(startAngle) };
    const outerEnd = { x: cx + outerR * Math.cos(endAngle), y: cy + outerR * Math.sin(endAngle) };
    const innerStart = { x: cx + innerR * Math.cos(endAngle), y: cy + innerR * Math.sin(endAngle) };
    const innerEnd = { x: cx + innerR * Math.cos(startAngle), y: cy + innerR * Math.sin(startAngle) };

    const d = [
      `M${outerStart.x.toFixed(2)},${outerStart.y.toFixed(2)}`,
      `A${outerR},${outerR} 0 ${largeArc} 1 ${outerEnd.x.toFixed(2)},${outerEnd.y.toFixed(2)}`,
      `L${innerStart.x.toFixed(2)},${innerStart.y.toFixed(2)}`,
      `A${innerR},${innerR} 0 ${largeArc} 0 ${innerEnd.x.toFixed(2)},${innerEnd.y.toFixed(2)}`,
      'Z',
    ].join(' ');

    svg += `<path d="${d}" fill="${itemColors[i % itemColors.length]}" stroke="${colors.surface}" stroke-width="1"/>`;
    startAngle = endAngle;
  }

  // Center label
  const formatted = formatEuro(total);
  svg += `<text x="${cx}" y="${cy - Math.round(px(3))}" text-anchor="middle" font-size="${centerFont}" font-weight="700" font-family="${colors.font}" fill="${colors.text}">${escapeXml(formatted)}</text>`;
  svg += `<text x="${cx}" y="${cy + Math.round(px(8))}" text-anchor="middle" font-size="${subFont}" font-family="${colors.font}" fill="${colors.textMuted}">Ventas</text>`;

  svg += '</svg>';
  return svg;
}

// ---------------------------------------------------------------------------
// Waterfall chart SVG generator
// ---------------------------------------------------------------------------

export function renderWaterfallSvg(
  steps: { name: string; value: number; type: 'total' | 'increase' | 'decrease' }[],
  width: number,
  height: number,
  colors: ChartColors & { positive: string; negative: string; totalBar: string },
  placementWidth = 12,
): string {
  const px = (pt: number) => ptToPx(pt, width, placementWidth);
  const axisFont = Math.round(px(8));
  const valueFont = Math.round(px(7));
  const margin = { top: 20, right: 20, bottom: 50, left: 60 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  // Compute bar data
  let runningTotal = 0;
  const barData = steps.map((step) => {
    let base: number;
    let barHeight: number;
    if (step.type === 'total') {
      base = 0;
      barHeight = step.value;
      runningTotal = step.value;
    } else {
      base = step.value >= 0 ? runningTotal : runningTotal + step.value;
      barHeight = Math.abs(step.value);
      runningTotal += step.value;
    }
    return { ...step, base, barHeight, runningTotal };
  });

  // Scales
  const allValues = barData.flatMap((d) => [d.base, d.base + d.barHeight]);
  const yMin = Math.min(...allValues);
  const yMax = Math.max(...allValues);
  const yRange = yMax - yMin;
  const yPad = yRange * 0.08;
  const yDomainMin = yMin - yPad;
  const yDomainMax = yMax + yPad;

  const barW = innerW / steps.length;
  const gap = barW * 0.25;
  const barActualW = barW - gap;

  const scaleY = (v: number) => margin.top + innerH * (1 - (v - yDomainMin) / (yDomainMax - yDomainMin));

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" style="background:${colors.surface}">`;

  // Y-axis grid lines
  const tickCount = 5;
  for (let i = 0; i <= tickCount; i++) {
    const v = yDomainMin + (yDomainMax - yDomainMin) * (i / tickCount);
    const y = scaleY(v);
    svg += `<line x1="${margin.left}" y1="${y.toFixed(1)}" x2="${width - margin.right}" y2="${y.toFixed(1)}" stroke="${colors.border}" stroke-width="0.5" opacity="0.5"/>`;
    svg += `<text x="${margin.left - 8}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="${axisFont}" font-family="${colors.font}" fill="${colors.textMuted}">${formatCompact(v)}</text>`;
  }

  // Bars + connectors
  for (let i = 0; i < barData.length; i++) {
    const d = barData[i];
    const x = margin.left + i * barW + gap / 2;
    const y1 = scaleY(d.base + d.barHeight);
    const y2 = scaleY(d.base);
    const barH = Math.max(1, y2 - y1);
    const fill =
      d.type === 'total' ? colors.totalBar : d.value >= 0 ? colors.positive : colors.negative;

    svg += `<rect x="${x.toFixed(1)}" y="${y1.toFixed(1)}" width="${barActualW.toFixed(1)}" height="${barH.toFixed(1)}" fill="${fill}"/>`;

    // Value label above/below bar
    const labelY = d.type === 'total' || d.value >= 0 ? y1 - 5 : y2 + 12;
    svg += `<text x="${(x + barActualW / 2).toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" font-size="${valueFont}" font-weight="600" font-family="${colors.font}" fill="${colors.text}">${formatCompact(d.value)}</text>`;

    // Connector line to next bar
    if (i < barData.length - 1 && d.type !== 'total') {
      const nextX = margin.left + (i + 1) * barW + gap / 2;
      const connY = scaleY(d.runningTotal);
      svg += `<line x1="${(x + barActualW).toFixed(1)}" y1="${connY.toFixed(1)}" x2="${nextX.toFixed(1)}" y2="${connY.toFixed(1)}" stroke="${colors.border}" stroke-width="0.5" stroke-dasharray="3,2"/>`;
    }

    // X-axis label
    const labelX = x + barActualW / 2;
    const label = d.name.length > 12 ? d.name.slice(0, 11) + '\u2026' : d.name;
    svg += `<text x="${labelX.toFixed(1)}" y="${(height - margin.bottom + 14).toFixed(1)}" text-anchor="middle" font-size="${axisFont}" font-family="${colors.font}" fill="${colors.textMuted}">${escapeXml(label)}</text>`;
  }

  svg += '</svg>';
  return svg;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatEuro(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCompact(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(0)}k`;
  return value.toFixed(0);
}
