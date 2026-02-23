const SESSION_KEY_PREFIX = 'excalidraw-chart-capture-';

interface CardConfig {
  title?: string;
  subtitle?: string;
  accentColor?: string;
  fontFamily?: string;
  titleColor?: string;
  subtitleColor?: string;
  bgColor?: string;
}

/**
 * Captures a chart's SVG element, rasterizes it to a high-resolution PNG
 * data URL with an optional card frame (accent rule, title, subtitle),
 * and stores the result in sessionStorage for the annotate page to consume.
 *
 * Uses 3× scale and actual DOM dimensions for crisp output.
 */
export async function captureSvgForAnnotation(
  svgElement: SVGSVGElement,
  chartId: string,
  card?: CardConfig,
): Promise<void> {
  const clone = svgElement.cloneNode(true) as SVGSVGElement;

  // Ensure xmlns is set (required for SVG-as-image rendering)
  if (!clone.getAttribute('xmlns')) {
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  }

  // Use robust style inlining from the export pipeline (21 SVG properties, recursive)
  if (svgElement.isConnected) {
    const { inlineStylesForExport } = await import('@core/export/image/exportSvg');
    inlineStylesForExport(svgElement, clone);
  }

  // Strip any residual Framer Motion transform/opacity styles that cloneNode
  // may have copied from elements mid-animation. Static SVG elements position
  // via x/y/width/height attributes — inline transform: scaleY(...) would
  // shrink captured bars.
  clone.querySelectorAll('[style]').forEach((el) => {
    const s = (el as HTMLElement).style;
    if (s.transform) s.transform = '';
    if (s.transformOrigin) s.transformOrigin = '';
  });

  // Use actual rendered DOM dimensions — charts sized via CSS/ParentSize
  // won't have width/height attributes, so getAttribute falls back to wrong defaults
  const rect = svgElement.getBoundingClientRect();
  const svgWidth = rect.width || parseFloat(clone.getAttribute('width') || '600');
  const svgHeight = rect.height || parseFloat(clone.getAttribute('height') || '400');

  // 3× scale for high-resolution annotation output
  const scale = 3;

  // Set clone dimensions to scaled values with a viewBox at original size.
  // This tells the browser's SVG rasterizer to produce a high-resolution bitmap
  // instead of rasterizing at 1× and then stretching (which causes blurriness).
  const origViewBox = clone.getAttribute('viewBox');
  if (!origViewBox) {
    clone.setAttribute('viewBox', `0 0 ${svgWidth} ${svgHeight}`);
  }
  clone.setAttribute('width', String(svgWidth * scale));
  clone.setAttribute('height', String(svgHeight * scale));

  // Card chrome dimensions (in logical pixels, scaled on canvas)
  const accentH = card?.title ? 4 : 0;
  const titleH = card?.title ? 28 : 0;
  const subtitleH = card?.subtitle ? 18 : 0;
  const headerPadTop = card?.title ? 12 : 0;
  const headerPadBottom = card?.title ? 8 : 0;
  const headerH = accentH + headerPadTop + titleH + subtitleH + headerPadBottom;
  const padX = card?.title ? 16 : 0;
  const padBottom = card?.title ? 12 : 0;

  const totalWidth = svgWidth + padX * 2;
  const totalHeight = headerH + svgHeight + padBottom;

  // Serialise SVG → Blob → Image → Canvas → PNG data URL
  const svgData = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvasW = totalWidth * scale;
        const canvasH = totalHeight * scale;
        const canvas = document.createElement('canvas');
        canvas.width = canvasW;
        canvas.height = canvasH;
        const ctx = canvas.getContext('2d')!;

        // Card background
        ctx.fillStyle = card?.bgColor || '#ffffff';
        ctx.fillRect(0, 0, canvasW, canvasH);

        if (card?.title) {
          // Accent rule
          ctx.fillStyle = card.accentColor || '#e3120b';
          ctx.fillRect(0, 0, canvasW, accentH * scale);

          // Title — scale font sizes for the high-res canvas
          const font = card.fontFamily || 'system-ui, -apple-system, sans-serif';
          ctx.fillStyle = card.titleColor || '#1a1a1a';
          ctx.font = `700 ${18 * scale}px ${font}`;
          ctx.textBaseline = 'top';
          ctx.fillText(card.title, padX * scale, (accentH + headerPadTop) * scale);

          // Subtitle
          if (card.subtitle) {
            ctx.fillStyle = card.subtitleColor || '#888888';
            ctx.font = `400 ${13 * scale}px ${font}`;
            ctx.fillText(card.subtitle, padX * scale, (accentH + headerPadTop + titleH) * scale);
          }
        }

        // Chart SVG — image is already rasterized at scale× resolution by the browser
        ctx.drawImage(img, padX * scale, headerH * scale, svgWidth * scale, svgHeight * scale);

        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/png'));
      } catch (e) {
        URL.revokeObjectURL(url);
        reject(new Error(`Canvas export failed: ${e}`));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to rasterize SVG — the image could not be loaded from the serialized SVG.'));
    };
    img.src = url;
  });

  const payload = JSON.stringify({
    dataUrl,
    width: totalWidth * scale,
    height: totalHeight * scale,
  });
  try {
    sessionStorage.setItem(SESSION_KEY_PREFIX + chartId, payload);
  } catch {
    // sessionStorage quota exceeded — try clearing old captures first
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith(SESSION_KEY_PREFIX) && key !== SESSION_KEY_PREFIX + chartId) {
        sessionStorage.removeItem(key);
      }
    }
    // Retry — wrap in try/catch for environments where storage is fully unavailable
    try {
      sessionStorage.setItem(SESSION_KEY_PREFIX + chartId, payload);
    } catch {
      console.warn('[captureSvgForAnnotation] sessionStorage unavailable');
    }
  }
}

/** Retrieve captured chart image from sessionStorage. */
export function getCapturedChart(chartId: string): {
  dataUrl: string;
  width: number;
  height: number;
} | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY_PREFIX + chartId);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
