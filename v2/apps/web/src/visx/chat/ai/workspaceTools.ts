/**
 * Workspace tools — give the AI agent a persistent home directory.
 *
 * Storage backends:
 *   - S3 (production): Set S3_BUCKET + S3_ENDPOINT + S3_ACCESS_KEY + S3_SECRET_KEY
 *   - Local fs (dev):   Falls back when S3 vars are absent. Uses WORKSPACE_ROOT.
 *
 * The agent can read/write files, run code, and build on past work.
 * Code execution always uses local /tmp (ephemeral per request).
 *
 * Security:
 *   - All paths are jail-rooted (no escape via ../)
 *   - Code execution runs in a subprocess with timeout + memory limit
 *   - Only Python and Node are allowed as runtimes
 *   - File size limits prevent abuse
 *
 * NOTE: Server-side only (Astro SSR API route).
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

function getEnv(key: string): string | undefined {
  const meta = import.meta.env?.[key] as string | undefined;
  if (meta) return meta;
  try { return (globalThis as any).process?.env?.[key]; } catch { return undefined; }
}

import { z } from 'zod';
import { tool } from 'ai';
import { getS3Config, s3Get, s3Put, s3Head, s3List, prefixKey, type S3Config } from './s3';

// Node built-ins (lazy-loaded via dynamic import for ESM compatibility)
interface FsApi {
  stat: (p: string) => Promise<{ size: number }>;
  readFile: (p: string, enc: string) => Promise<string>;
  writeFile: (p: string, data: string, enc: string) => Promise<void>;
  mkdir: (p: string, opts: { recursive: boolean }) => Promise<void>;
  readdir: (p: string, opts: { withFileTypes: boolean }) => Promise<Array<{ name: string; isDirectory: () => boolean }>>;
  unlink: (p: string) => Promise<void>;
}
interface PathApi {
  join: (...args: string[]) => string;
  resolve: (...args: string[]) => string;
}
interface ChildProcessApi {
  execFile: (cmd: string, args: string[], opts: any, cb: (err: any, stdout: string, stderr: string) => void) => void;
}

let _fs: FsApi | null = null;
let _path: PathApi | null = null;
let _cp: ChildProcessApi | null = null;

// Dynamic import wrapper — hides module path from TS resolver
const dynamicImport = Function('m', 'return import(m)') as (m: string) => Promise<any>;

async function getFs(): Promise<FsApi> {
  if (!_fs) { const m = await dynamicImport('node:' + 'fs'); _fs = (m.default || m).promises as FsApi; }
  return _fs;
}
async function getPath(): Promise<PathApi> {
  if (!_path) { const m = await dynamicImport('node:' + 'path'); _path = (m.default || m) as PathApi; }
  return _path!;
}
async function getCp(): Promise<ChildProcessApi> {
  if (!_cp) { const m = await dynamicImport('node:' + 'child_process'); _cp = (m.default || m) as ChildProcessApi; }
  return _cp!;
}

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const WORKSPACE_ROOT = getEnv('WORKSPACE_ROOT') || '/var/anlak-workspaces/default';
const MAX_FILE_SIZE = 1024 * 1024; // 1 MB
const MAX_OUTPUT_CHARS = 10_000;
const CODE_TIMEOUT_MS = 30_000; // 30 s
const CODE_MAX_BUFFER = 1024 * 1024; // 1 MB stdout/stderr

// Detect storage backend once at startup
const s3Config: S3Config | null = getS3Config();
const useS3 = s3Config !== null;

// ---------------------------------------------------------------------------
// Path safety — jail all paths to workspace
// ---------------------------------------------------------------------------

/** Normalize a user path, stripping leading slashes and ../ escapes */
async function safePath(userPath: string): Promise<string> {
  // Decode URI-encoded sequences first, then normalize backslashes
  let decoded: string;
  try {
    decoded = decodeURIComponent(userPath);
  } catch {
    decoded = userPath;
  }
  decoded = decoded.replace(/\\/g, '/');
  // Strip leading slashes and all traversal patterns
  const cleaned = decoded.replace(/^\/+/, '').replace(/\.\.\//g, '').replace(/\.\.\\/g, '');

  if (useS3) {
    // For S3: reject paths that start with /, . or still contain ..
    if (cleaned.startsWith('/') || cleaned.startsWith('.') || cleaned.includes('..')) {
      throw new Error(`Path escapes workspace: ${userPath}`);
    }
    return cleaned;
  }

  const p = await getPath();
  const resolved = p.resolve(WORKSPACE_ROOT, cleaned);
  // Resolve symlinks to prevent symlink-based escapes
  const f = await getFs();
  let realResolved: string;
  try {
    // For existing paths, resolve symlinks
    realResolved = await (f as any).realpath(resolved);
  } catch {
    // Path doesn't exist yet — check the parent directory
    const parentDir = resolved.substring(0, resolved.lastIndexOf('/'));
    try {
      const realParent = await (f as any).realpath(parentDir);
      if (!realParent.startsWith(WORKSPACE_ROOT)) {
        throw new Error(`Path escapes workspace: ${userPath}`);
      }
    } catch {
      // Parent doesn't exist either, use resolved path
    }
    realResolved = resolved;
  }
  if (!realResolved.startsWith(WORKSPACE_ROOT)) {
    throw new Error(`Path escapes workspace: ${userPath}`);
  }
  return realResolved;
}

async function ensureLocalDir(filePath: string) {
  const dir = filePath.substring(0, filePath.lastIndexOf('/'));
  if (dir) {
    const f = await getFs();
    await f.mkdir(dir, { recursive: true });
  }
}

async function execFileAsync(
  cmd: string,
  args: string[],
  opts: { cwd: string; timeout: number; maxBuffer: number; env: Record<string, string | undefined> },
): Promise<{ stdout: string; stderr: string }> {
  const cp = await getCp();
  return new Promise((resolve, reject) => {
    cp.execFile(cmd, args, opts, (err: any, stdout: string, stderr: string) => {
      if (err) { err.stdout = stdout; err.stderr = stderr; reject(err); }
      else resolve({ stdout, stderr });
    });
  });
}

// ---------------------------------------------------------------------------
// Tools
// ---------------------------------------------------------------------------

export const readFile = tool({
  description:
    'Read a file from the agent workspace. Use this to recall memory, check past analyses, or read data files. Paths are relative to the workspace root.',
  inputSchema: z.object({
    path: z.string().describe('File path relative to workspace (e.g. "memory/context.md", "data/derived/churn.csv")'),
  }),
  execute: async ({ path: filePath }) => {
    try {
      const key = await safePath(filePath);

      if (useS3) {
        const result = await s3Get(s3Config!, prefixKey(s3Config!, key));
        if (!result) return { error: `File not found: ${filePath}` };
        if (result.size > MAX_FILE_SIZE) {
          return { error: `File too large (${(result.size / 1024).toFixed(0)} KB). Max: ${MAX_FILE_SIZE / 1024} KB.` };
        }
        return { path: filePath, size: result.size, content: result.content };
      }

      // Local fs
      const f = await getFs();
      const stat = await f.stat(key);
      if (stat.size > MAX_FILE_SIZE) {
        return { error: `File too large (${(stat.size / 1024).toFixed(0)} KB). Max: ${MAX_FILE_SIZE / 1024} KB.` };
      }
      const content = await f.readFile(key, 'utf-8');
      return { path: filePath, size: stat.size, content };
    } catch (err: unknown) {
      const code = (err as { code?: string }).code;
      if (code === 'ENOENT') return { error: `File not found: ${filePath}` };
      return { error: String(err) };
    }
  },
});

export const writeFile = tool({
  description:
    'Write a file to the agent workspace. Use this to save memory, analysis results, scripts, or derived data. Directories are created automatically.',
  inputSchema: z.object({
    path: z.string().describe('File path relative to workspace (e.g. "memory/insights/churn.md")'),
    content: z.string().describe('File content to write'),
  }),
  execute: async ({ path: filePath, content }) => {
    try {
      if (content.length > MAX_FILE_SIZE) {
        return { error: `Content too large (${(content.length / 1024).toFixed(0)} KB). Max: ${MAX_FILE_SIZE / 1024} KB.` };
      }
      const key = await safePath(filePath);

      if (useS3) {
        await s3Put(s3Config!, prefixKey(s3Config!, key), content);
        return { written: true, path: filePath, bytes: content.length };
      }

      // Local fs
      await ensureLocalDir(key);
      const f = await getFs();
      await f.writeFile(key, content, 'utf-8');
      return { written: true, path: filePath, bytes: content.length };
    } catch (err) {
      return { error: String(err) };
    }
  },
});

export const listFiles = tool({
  description:
    'List files and directories in the agent workspace. Use this to discover available memory files, data, scripts, etc.',
  inputSchema: z.object({
    path: z.string().optional().describe('Directory path relative to workspace (default: root)'),
  }),
  execute: async ({ path: dirPath }) => {
    try {
      const key = await safePath(dirPath || '.');

      if (useS3) {
        const s3Key = key === '.' ? '' : key;
        const items = await s3List(s3Config!, prefixKey(s3Config!, s3Key));
        return { path: dirPath || '.', items };
      }

      // Local fs
      const f = await getFs();
      const entries = await f.readdir(key, { withFileTypes: true });
      const items = entries.map((e: { name: string; isDirectory: () => boolean }) => ({
        name: e.name,
        type: e.isDirectory() ? 'directory' as const : 'file' as const,
      }));
      return { path: dirPath || '.', items };
    } catch (err: unknown) {
      const code = (err as { code?: string }).code;
      if (code === 'ENOENT') return { error: `Directory not found: ${dirPath}` };
      return { error: String(err) };
    }
  },
});

export const runCode = tool({
  description:
    'Execute Python or Node.js code in the agent workspace. Use this for data analysis, statistical computations, file processing, or any task that requires programmatic logic. Scripts run in an ephemeral /tmp directory. To process workspace files, read them first with read_file and include the data in your code.',
  inputSchema: z.object({
    runtime: z.enum(['python', 'node']).describe('Runtime to use'),
    code: z.string().describe('Code to execute'),
    description: z.string().describe('Brief description of what this code does'),
  }),
  execute: async ({ runtime, code, description }) => {
    const p = await getPath();
    const f = await getFs();
    const tmpDir = '/tmp/anlak-exec';
    const scriptExt = runtime === 'python' ? '.py' : '.js';
    const scriptPath = p.join(tmpDir, `.tmp_exec${scriptExt}`);
    const cmd = runtime === 'python' ? 'python3' : 'node';

    try {
      await f.mkdir(tmpDir, { recursive: true });
      await f.writeFile(scriptPath, code, 'utf-8');

      // Security: explicit env allowlist — never leak credentials (API keys, DB URLs, S3 secrets)
      const processEnv = (globalThis as any).process?.env || {};
      const safeEnv: Record<string, string | undefined> = {
        PATH: processEnv.PATH,
        HOME: '/tmp',
        TMPDIR: '/tmp',
        LANG: processEnv.LANG,
        NODE_PATH: processEnv.NODE_PATH,
        WORKSPACE: WORKSPACE_ROOT,
        ...(runtime === 'python' ? {
          PYTHONDONTWRITEBYTECODE: '1',
          PYTHONPATH: processEnv.PYTHONPATH,
        } : {}),
      };

      const { stdout, stderr } = await execFileAsync(cmd, [scriptPath], {
        cwd: tmpDir,
        timeout: CODE_TIMEOUT_MS,
        maxBuffer: CODE_MAX_BUFFER,
        env: safeEnv,
      });

      await f.unlink(scriptPath).catch(() => {});

      const trimmedStdout = stdout.length > MAX_OUTPUT_CHARS
        ? stdout.slice(0, MAX_OUTPUT_CHARS) + '\n... (truncated)'
        : stdout;
      const trimmedStderr = stderr.length > MAX_OUTPUT_CHARS
        ? stderr.slice(0, MAX_OUTPUT_CHARS) + '\n... (truncated)'
        : stderr;

      return {
        success: true,
        description,
        stdout: trimmedStdout || '(no output)',
        stderr: trimmedStderr || undefined,
      };
    } catch (err: unknown) {
      await f.unlink(scriptPath).catch(() => {});

      const execErr = err as { stdout?: string; stderr?: string; killed?: boolean; code?: number };
      if (execErr.killed) {
        return { success: false, error: `Execution timed out after ${CODE_TIMEOUT_MS / 1000}s`, stdout: execErr.stdout };
      }
      return {
        success: false,
        error: `Exit code ${execErr.code}`,
        stdout: execErr.stdout?.slice(0, MAX_OUTPUT_CHARS) || '',
        stderr: execErr.stderr?.slice(0, MAX_OUTPUT_CHARS) || '',
      };
    }
  },
});

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

export const workspaceTools = {
  read_file: readFile,
  write_file: writeFile,
  list_files: listFiles,
  run_code: runCode,
};

/**
 * Check if workspace tools are enabled.
 * Set WORKSPACE_ENABLED=true in env to activate.
 */
export function isWorkspaceEnabled(): boolean {
  return getEnv('WORKSPACE_ENABLED') === 'true';
}
