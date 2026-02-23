import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from '@core/theme';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TreeItem {
  name: string;
  type: 'file' | 'directory';
  size?: number;
  path: string;
  children?: TreeItem[];
  expanded?: boolean;
}

interface WorkspaceExplorerProps {
  open: boolean;
  onClose: () => void;
}

// ---------------------------------------------------------------------------
// File icons by extension
// ---------------------------------------------------------------------------

const EXT_ICONS: Record<string, string> = {
  md: '📝', txt: '📄', csv: '📊', json: '{ }', py: '🐍', js: '⚡', ts: '⚡',
  html: '🌐', css: '🎨', sql: '🗄️', yaml: '⚙️', yml: '⚙️', sh: '🖥️',
  png: '🖼️', jpg: '🖼️', svg: '🖼️', pdf: '📕',
};

function fileIcon(name: string): string {
  const ext = name.split('.').pop()?.toLowerCase() || '';
  return EXT_ICONS[ext] || '📄';
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// ---------------------------------------------------------------------------
// TreeNode
// ---------------------------------------------------------------------------

function TreeNode({
  item,
  depth,
  onToggle,
  onFileClick,
  tokens,
}: {
  item: TreeItem;
  depth: number;
  onToggle: (path: string) => void;
  onFileClick: (path: string) => void;
  tokens: ReturnType<typeof useTheme>['tokens'];
}) {
  const isDir = item.type === 'directory';
  const indent = 12 + depth * 16;

  return (
    <>
      <button
        onClick={() => isDir ? onToggle(item.path) : onFileClick(item.path)}
        style={{
          display: 'flex', alignItems: 'center', gap: 4,
          width: '100%', padding: `4px 8px 4px ${indent}px`,
          background: 'none', border: 'none', cursor: 'pointer',
          fontFamily: tokens.fonts.ui, fontSize: 11, textAlign: 'left',
          color: isDir ? tokens.colors.textPrimary : tokens.colors.textSecondary,
          fontWeight: isDir ? 600 : 400,
        }}
        onMouseEnter={e => (e.currentTarget.style.background = tokens.colors.surfaceAlt)}
        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
      >
        {/* Expand chevron for dirs */}
        {isDir && (
          <svg
            width="10" height="10" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
            style={{
              transform: item.expanded ? 'rotate(90deg)' : 'rotate(0deg)',
              transition: 'transform 0.15s',
              flexShrink: 0,
            }}
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        )}
        {!isDir && <span style={{ width: 10 }} />}

        {/* Icon */}
        <span style={{ fontSize: 12, flexShrink: 0 }}>
          {isDir ? (item.expanded ? '📂' : '📁') : fileIcon(item.name)}
        </span>

        {/* Name */}
        <span style={{
          flex: 1, overflow: 'hidden', textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {item.name}
        </span>

        {/* Size badge for files */}
        {!isDir && item.size != null && (
          <span style={{
            fontSize: 9, color: tokens.colors.textMuted,
            flexShrink: 0,
          }}>
            {formatSize(item.size)}
          </span>
        )}
      </button>

      {/* Children */}
      {isDir && item.expanded && item.children && (
        item.children.map(child => (
          <TreeNode
            key={child.path}
            item={child}
            depth={depth + 1}
            onToggle={onToggle}
            onFileClick={onFileClick}
            tokens={tokens}
          />
        ))
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// FilePreview
// ---------------------------------------------------------------------------

function FilePreview({
  path,
  onClose,
  tokens,
}: {
  path: string;
  onClose: () => void;
  tokens: ReturnType<typeof useTheme>['tokens'];
}) {
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`/api/workspace/read?path=${encodeURIComponent(path)}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) setError(data.error);
        else setContent(data.content);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [path]);

  const fileName = path.split('/').pop() || path;
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  const isMono = ['json', 'py', 'js', 'ts', 'sh', 'sql', 'yaml', 'yml', 'csv'].includes(ext);

  return (
    <div style={{
      borderTop: `1px solid ${tokens.colors.borderLight}`,
      display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0,
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '6px 12px', borderBottom: `1px solid ${tokens.colors.borderLight}`,
      }}>
        <span style={{ fontSize: 12 }}>{fileIcon(fileName)}</span>
        <span style={{
          flex: 1, fontSize: 11, fontWeight: 600,
          color: tokens.colors.textPrimary,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {fileName}
        </span>
        <button
          onClick={onClose}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: tokens.colors.textMuted, fontSize: 14, padding: '0 2px',
            lineHeight: 1,
          }}
        >
          &times;
        </button>
      </div>

      {/* Content */}
      <div style={{
        flex: 1, overflowY: 'auto', padding: '8px 12px',
      }}>
        {loading && (
          <div style={{ fontSize: 11, color: tokens.colors.textMuted }}>Loading...</div>
        )}
        {error && (
          <div style={{ fontSize: 11, color: tokens.colors.negative }}>{error}</div>
        )}
        {content != null && (
          <pre style={{
            fontSize: 11, lineHeight: 1.5, margin: 0,
            fontFamily: isMono ? (tokens.fonts.mono || 'monospace') : tokens.fonts.ui,
            color: tokens.colors.textPrimary,
            whiteSpace: 'pre-wrap', wordBreak: 'break-word',
          }}>
            {content}
          </pre>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// WorkspaceExplorer
// ---------------------------------------------------------------------------

export function WorkspaceExplorer({ open, onClose }: WorkspaceExplorerProps) {
  const { tokens } = useTheme();
  const [tree, setTree] = useState<TreeItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewPath, setPreviewPath] = useState<string | null>(null);

  // Fetch root directory on mount
  const fetchDir = useCallback(async (dirPath: string): Promise<TreeItem[]> => {
    const res = await fetch(`/api/workspace/tree?path=${encodeURIComponent(dirPath)}`);
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    return (data.items || []).map((item: { name: string; type: 'file' | 'directory'; size?: number }) => ({
      ...item,
      path: dirPath ? `${dirPath}/${item.name}` : item.name,
      expanded: false,
      children: item.type === 'directory' ? [] : undefined,
    }));
  }, []);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError(null);
    fetchDir('')
      .then(items => setTree(items))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [open, fetchDir]);

  // Toggle directory: expand/collapse + lazy-load children
  const handleToggle = useCallback(async (dirPath: string) => {
    setTree(prev => {
      const toggle = (items: TreeItem[]): TreeItem[] =>
        items.map(item => {
          if (item.path === dirPath && item.type === 'directory') {
            return { ...item, expanded: !item.expanded };
          }
          if (item.children) {
            return { ...item, children: toggle(item.children) };
          }
          return item;
        });
      return toggle(prev);
    });

    // Lazy-load children if empty
    setTree(prev => {
      const find = (items: TreeItem[]): TreeItem | null => {
        for (const item of items) {
          if (item.path === dirPath) return item;
          if (item.children) {
            const found = find(item.children);
            if (found) return found;
          }
        }
        return null;
      };
      const node = find(prev);
      if (node && node.expanded && node.children && node.children.length === 0) {
        // Trigger async load
        fetchDir(dirPath).then(children => {
          setTree(current => {
            const update = (items: TreeItem[]): TreeItem[] =>
              items.map(item => {
                if (item.path === dirPath) return { ...item, children };
                if (item.children) return { ...item, children: update(item.children) };
                return item;
              });
            return update(current);
          });
        });
      }
      return prev;
    });
  }, [fetchDir]);

  const handleRefresh = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchDir('')
      .then(items => setTree(items))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [fetchDir]);

  if (!open) return null;

  return (
    <aside style={{
      width: 260,
      borderRight: `1px solid ${tokens.colors.border}`,
      background: tokens.colors.surface,
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      height: '100%',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '12px 12px 10px',
        borderBottom: `1px solid ${tokens.colors.borderLight}`,
      }}>
        <span style={{ fontSize: 13 }}>🗄️</span>
        <span style={{
          flex: 1, fontSize: 12, fontWeight: 600,
          color: tokens.colors.textPrimary,
          letterSpacing: '-0.01em',
        }}>
          Workspace
        </span>
        {/* Refresh button */}
        <button
          onClick={handleRefresh}
          title="Refresh"
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: tokens.colors.textMuted, padding: 2, fontSize: 12,
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
        </button>
        {/* Close button */}
        <button
          onClick={onClose}
          title="Close workspace"
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: tokens.colors.textMuted, padding: 2, fontSize: 14,
            lineHeight: 1,
          }}
        >
          &times;
        </button>
      </div>

      {/* Tree area */}
      <div style={{
        flex: previewPath ? undefined : 1,
        height: previewPath ? '50%' : undefined,
        overflowY: 'auto', padding: '4px 0',
      }}>
        {loading && (
          <div style={{
            padding: '16px 12px', fontSize: 11,
            color: tokens.colors.textMuted, textAlign: 'center',
          }}>
            Loading workspace...
          </div>
        )}
        {error && (
          <div style={{
            padding: '12px', fontSize: 11,
            color: tokens.colors.negative,
          }}>
            {error}
          </div>
        )}
        {!loading && !error && tree.length === 0 && (
          <div style={{
            padding: '24px 12px', fontSize: 11,
            color: tokens.colors.textMuted, textAlign: 'center',
            lineHeight: 1.5,
          }}>
            Workspace is empty.<br />
            The AI agent will create files here as it works.
          </div>
        )}
        {tree.map(item => (
          <TreeNode
            key={item.path}
            item={item}
            depth={0}
            onToggle={handleToggle}
            onFileClick={setPreviewPath}
            tokens={tokens}
          />
        ))}
      </div>

      {/* File preview pane */}
      {previewPath && (
        <FilePreview
          path={previewPath}
          onClose={() => setPreviewPath(null)}
          tokens={tokens}
        />
      )}

      {/* Footer */}
      <div style={{
        padding: '6px 12px', borderTop: `1px solid ${tokens.colors.borderLight}`,
        fontSize: 9, color: tokens.colors.textMuted,
        display: 'flex', alignItems: 'center', gap: 4,
      }}>
        <span style={{
          width: 5, height: 5, borderRadius: '50%',
          background: tokens.colors.positive,
        }} />
        S3-backed persistent storage
      </div>
    </aside>
  );
}
