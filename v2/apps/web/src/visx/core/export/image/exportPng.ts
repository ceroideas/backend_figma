export interface ExportHeader {
  title: string;
  subtitle?: string;
  fontFamily?: string;
  titleColor?: string;
  subtitleColor?: string;
  accentColor?: string;
  backgroundColor?: string;
}

export async function exportPng(
  svgElement: SVGSVGElement,
  filename: string,
  scale = 2,
  format: 'png' | 'jpeg' = 'png',
  header?: ExportHeader,
) {
  // Inline computed styles so the rasterized image looks correct
  const svgClone = svgElement.cloneNode(true) as SVGSVGElement;
  if (svgElement.isConnected) {
    const { inlineStylesForExport } = await import('./exportSvg');
    inlineStylesForExport(svgElement, svgClone);
  }
  const svgData = new XMLSerializer().serializeToString(svgClone);
  const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  const rect = svgElement.getBoundingClientRect();

  // Calculate header height in scaled pixels
  const pad = 20 * scale;
  let headerHeight = 0;
  if (header) {
    const accentH = 4 * scale;
    const titleH = 22 * scale;   // 18px font + leading
    const subtitleH = header.subtitle ? 17 * scale : 0; // 13px font + leading
    const gap = header.subtitle ? 4 * scale : 0;
    headerHeight = accentH + pad + titleH + gap + subtitleH + 12 * scale;
  }

  const canvas = document.createElement('canvas');
  canvas.width = rect.width * scale;
  canvas.height = rect.height * scale + headerHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context not available');

  // Fill background
  const bg = header?.backgroundColor || '#ffffff';
  if (format === 'jpeg' || header) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Draw header
  if (header) {
    const font = header.fontFamily || 'system-ui, -apple-system, sans-serif';
    ctx.textBaseline = 'top';

    // Accent bar
    ctx.fillStyle = header.accentColor || '#c0392b';
    ctx.fillRect(0, 0, canvas.width, 4 * scale);

    let y = 4 * scale + pad;

    // Title
    ctx.font = `bold ${18 * scale}px ${font}`;
    ctx.fillStyle = header.titleColor || '#1a1a2e';
    ctx.fillText(header.title, pad, y);
    y += 22 * scale;

    // Subtitle
    if (header.subtitle) {
      y += 4 * scale;
      ctx.font = `${13 * scale}px ${font}`;
      ctx.fillStyle = header.subtitleColor || '#6b6b7b';
      ctx.fillText(header.subtitle, pad, y);
    }
  }

  return new Promise<void>((resolve, reject) => {
    img.onload = () => {
      ctx.drawImage(img, 0, headerHeight, rect.width * scale, rect.height * scale);
      URL.revokeObjectURL(url);

      canvas.toBlob(
        (blob) => {
          if (!blob) { reject(new Error('Canvas toBlob returned null')); return; }
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `${filename}.${format}`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          resolve();
        },
        format === 'jpeg' ? 'image/jpeg' : 'image/png',
        0.95,
      );
    };
    img.src = url;
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Failed to load SVG image for export')); };
  });
}
