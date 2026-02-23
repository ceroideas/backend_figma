declare global {
  interface Window {
    umami?: {
      track: (name: string, data?: Record<string, string | number>) => void;
    };
  }
}

export function trackEvent(name: string, data?: Record<string, string | number>) {
  try {
    window.umami?.track(name, data);
  } catch {
    // silently ignore if umami not loaded
  }
}

export function trackChatMessage(message: string, mode: 'ai' | 'local') {
  trackEvent('chat_message', {
    mode,
    length: message.length,
  });
}

export function trackChatResponse(chartType?: string, mode?: string) {
  trackEvent('chat_response', {
    chart_type: chartType ?? 'none',
    mode: mode ?? 'unknown',
  });
}

export function trackFileUpload(fileType: string, rowCount: number) {
  trackEvent('file_upload', { file_type: fileType, row_count: rowCount });
}

export function trackThemeChange(theme: string) {
  trackEvent('theme_change', { theme });
}
