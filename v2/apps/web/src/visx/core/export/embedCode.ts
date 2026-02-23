function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function generateEmbedCode(
  chartType: string,
  baseUrl: string,
  width = 600,
  height = 400,
  dataUrl?: string,
  inlineDataJson?: string,
) {
  const url = new URL(`/embed/${chartType}`, baseUrl);
  if (dataUrl) {
    url.searchParams.set('dataUrl', dataUrl);
  } else if (inlineDataJson) {
    // Base64-encode the JSON data for inline embedding
    const encoded = btoa(unescape(encodeURIComponent(inlineDataJson)));
    url.searchParams.set('data', encoded);
  }
  return `<iframe
  src="${url.toString()}"
  width="${width}"
  height="${height}"
  frameborder="0"
  style="border: 1px solid #d8dce2; border-radius: 8px;"
  title="${escapeHtml(chartType)} chart"
></iframe>`;
}
