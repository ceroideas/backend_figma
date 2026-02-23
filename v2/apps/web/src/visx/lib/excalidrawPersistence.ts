const STORAGE_KEY_PREFIX = 'excalidraw-scene-';

export interface PersistedScene {
  elements: readonly any[];
  appState?: Record<string, any>;
  files?: Record<string, any>;
}

export function saveScene(chartId: string, scene: PersistedScene): void {
  try {
    localStorage.setItem(
      STORAGE_KEY_PREFIX + chartId,
      JSON.stringify({
        elements: scene.elements,
        appState: scene.appState,
        files: scene.files,
      }),
    );
  } catch {
    // Storage full or private browsing — silently ignore
  }
}

export function loadScene(chartId: string): PersistedScene | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFIX + chartId);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearScene(chartId: string): void {
  try {
    localStorage.removeItem(STORAGE_KEY_PREFIX + chartId);
  } catch {
    // ignore
  }
}
