// Shim for import.meta.env and import.meta.glob used by visx code ported from Astro/Vite.
// In Next.js, process.env is the standard — these files all fall back to it.
// import.meta.glob is Vite-only; the chartRegistry handles its absence at runtime.
interface ImportMeta {
  readonly env?: Record<string, string | boolean | undefined> & {
    DEV?: boolean;
    MODE?: string;
  };
  readonly glob?: <T = unknown>(
    pattern: string,
    options?: { eager?: boolean; query?: string; import?: string },
  ) => Record<string, T>;
}

// Shim for optional RevoGrid dependency (used by waterfall-demo)
declare module '@revolist/revogrid/loader' {
  export function defineCustomElements(): void;
}
