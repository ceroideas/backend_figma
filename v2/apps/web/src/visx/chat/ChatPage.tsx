import React, { useState } from 'react';
import { AIContextProvider } from '@core/hooks';
import { useThread } from './useThread';
import { ThemeProvider, useTheme, THEME_NAMES } from '@core/theme';
import { getRecommendableCharts } from '@core/registry';
import { ChatPanelAI } from './ChatPanelAI';
import { WorkspaceExplorer } from './WorkspaceExplorer';
import type { ThemeName } from '@core/theme/themeTypes';

function ChatPageInner() {
  const { tokens, themeName, setTheme } = useTheme();
  const { threads, activeThreadId, createThread, switchThread, deleteThread, renameThread } = useThread();
  const chartCount = React.useMemo(() => getRecommendableCharts().length, []);
  const threadId = activeThreadId || 'default';

  const [archivedIds, setArchivedIds] = useState<Set<string>>(() => {
    try {
      const stored = localStorage.getItem('anlak-archived-threads');
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch { return new Set(); }
  });
  const [showArchived, setShowArchived] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [workspaceOpen, setWorkspaceOpen] = useState(false);

  function persistArchived(ids: Set<string>) {
    setArchivedIds(ids);
    try { localStorage.setItem('anlak-archived-threads', JSON.stringify([...ids])); } catch { /* ignore */ }
  }

  function archiveThread(id: string) {
    const next = new Set(archivedIds);
    next.add(id);
    persistArchived(next);
  }

  function unarchiveThread(id: string) {
    const next = new Set(archivedIds);
    next.delete(id);
    persistArchived(next);
  }

  const activeThreads = threads.filter(t => !archivedIds.has(t.id));
  const archivedThreads = threads.filter(t => archivedIds.has(t.id));

  function startRename(id: string, currentTitle: string) {
    setEditingId(id);
    setEditTitle(currentTitle);
  }

  function commitRename(id: string) {
    if (editTitle.trim()) {
      renameThread(id, editTitle.trim());
    }
    setEditingId(null);
  }

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      fontFamily: tokens.fonts.ui,
      background: tokens.colors.bg,
      color: tokens.colors.textPrimary,
    }}>
      {/* Sidebar */}
      <aside style={{
        width: 260,
        borderRight: `1px solid ${tokens.colors.border}`,
        background: tokens.colors.surface,
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
      }}>
        {/* Header */}
        <div style={{ padding: '16px 16px 12px', borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: tokens.colors.positive }} />
            <span style={{ fontSize: 14, fontWeight: 600, flex: 1 }}>Anlak Charts</span>
            <span style={{
              fontSize: 9, fontWeight: 600, color: tokens.colors.series.blue,
              background: `${tokens.colors.series.blue}15`, padding: '2px 6px', borderRadius: 4,
              letterSpacing: '0.05em',
            }}>AI</span>
          </div>
          <button
            onClick={() => createThread('New chat')}
            style={{
              width: '100%', padding: '8px 12px', fontSize: 12, fontWeight: 500,
              borderRadius: 6, border: `1px solid ${tokens.colors.border}`,
              background: tokens.colors.bg, color: tokens.colors.textPrimary,
              cursor: 'pointer', textAlign: 'left', fontFamily: tokens.fonts.ui,
            }}
          >
            + New chat
          </button>
        </div>

        {/* Thread list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 8 }}>
          {activeThreads.map(t => (
            <div
              key={t.id}
              onClick={() => switchThread(t.id)}
              style={{
                padding: '8px 10px', borderRadius: 6, fontSize: 12, cursor: 'pointer',
                background: t.id === threadId ? tokens.colors.surfaceAlt : 'transparent',
                color: t.id === threadId ? tokens.colors.textPrimary : tokens.colors.textSecondary,
                marginBottom: 2, display: 'flex', alignItems: 'center', gap: 6,
                position: 'relative',
              }}
              onDoubleClick={() => startRename(t.id, t.title)}
            >
              {editingId === t.id ? (
                <input
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  onBlur={() => commitRename(t.id)}
                  onKeyDown={e => { if (e.key === 'Enter') commitRename(t.id); if (e.key === 'Escape') setEditingId(null); }}
                  autoFocus
                  onClick={e => e.stopPropagation()}
                  style={{
                    flex: 1, fontSize: 12, padding: '2px 4px', borderRadius: 3,
                    border: `1px solid ${tokens.colors.series.blue}`,
                    background: tokens.colors.bg, color: tokens.colors.textPrimary,
                    fontFamily: tokens.fonts.ui, outline: 'none',
                  }}
                />
              ) : (
                <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {t.title}
                </span>
              )}
              {editingId !== t.id && (
                <div style={{ display: 'flex', gap: 2, opacity: 0.5 }}>
                  <button
                    onClick={e => { e.stopPropagation(); archiveThread(t.id); }}
                    title="Archive"
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer', padding: 2,
                      color: tokens.colors.textMuted, fontSize: 10,
                    }}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="21 8 21 21 3 21 3 8" /><rect x="1" y="3" width="22" height="5" /><line x1="10" y1="12" x2="14" y2="12" />
                    </svg>
                  </button>
                  <button
                    onClick={e => { e.stopPropagation(); deleteThread(t.id); }}
                    title="Delete"
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer', padding: 2,
                      color: tokens.colors.textMuted, fontSize: 10,
                    }}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          ))}

          {/* Archived section */}
          {archivedThreads.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <button
                onClick={() => setShowArchived(v => !v)}
                style={{
                  width: '100%', padding: '6px 10px', fontSize: 11, fontWeight: 500,
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: tokens.colors.textMuted, textAlign: 'left',
                  display: 'flex', alignItems: 'center', gap: 4,
                  fontFamily: tokens.fonts.ui,
                }}
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: showArchived ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s' }}>
                  <polyline points="9 18 15 12 9 6" />
                </svg>
                Archived ({archivedThreads.length})
              </button>
              {showArchived && archivedThreads.map(t => (
                <div
                  key={t.id}
                  onClick={() => { unarchiveThread(t.id); switchThread(t.id); }}
                  style={{
                    padding: '6px 10px', borderRadius: 6, fontSize: 11, cursor: 'pointer',
                    color: tokens.colors.textMuted, marginBottom: 2,
                    display: 'flex', alignItems: 'center', gap: 6, opacity: 0.7,
                  }}
                >
                  <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {t.title}
                  </span>
                  <button
                    onClick={e => { e.stopPropagation(); unarchiveThread(t.id); }}
                    title="Unarchive"
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer', padding: 2,
                      color: tokens.colors.textMuted, fontSize: 10,
                    }}
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer: theme picker + links */}
        <div style={{
          padding: '10px 16px', borderTop: `1px solid ${tokens.colors.borderLight}`,
          fontSize: 11, color: tokens.colors.textMuted,
        }}>
          {/* Theme picker */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <span style={{ fontSize: 10, fontWeight: 500 }}>Theme</span>
            <select
              value={themeName}
              onChange={e => setTheme(e.target.value as ThemeName)}
              style={{
                flex: 1, fontSize: 10, padding: '3px 6px', borderRadius: 4,
                border: `1px solid ${tokens.colors.border}`,
                background: tokens.colors.bg, color: tokens.colors.textPrimary,
                fontFamily: tokens.fonts.ui, cursor: 'pointer',
              }}
            >
              {THEME_NAMES.map(name => (
                <option key={name} value={name}>{name.charAt(0).toUpperCase() + name.slice(1)}</option>
              ))}
            </select>
          </div>

          {/* Workspace toggle */}
          <button
            onClick={() => setWorkspaceOpen(v => !v)}
            style={{
              width: '100%', padding: '6px 8px', fontSize: 11, fontWeight: 500,
              borderRadius: 4, marginBottom: 8, cursor: 'pointer',
              border: `1px solid ${workspaceOpen ? tokens.colors.series.blue + '40' : tokens.colors.border}`,
              background: workspaceOpen ? tokens.colors.series.blue + '10' : tokens.colors.bg,
              color: workspaceOpen ? tokens.colors.series.blue : tokens.colors.textSecondary,
              fontFamily: tokens.fonts.ui, textAlign: 'left',
              display: 'flex', alignItems: 'center', gap: 6,
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            </svg>
            Workspace
            <span style={{
              marginLeft: 'auto', width: 5, height: 5, borderRadius: '50%',
              background: workspaceOpen ? tokens.colors.positive : tokens.colors.textMuted,
            }} />
          </button>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <a href="/" style={{ color: tokens.colors.textMuted, textDecoration: 'none' }}>
              &larr; Back to showcase
            </a>
            <span>{chartCount} charts</span>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, minWidth: 0 }}>
        <ChatPanelAI variant="full" />
      </main>

      {/* Workspace file explorer (right panel) */}
      <WorkspaceExplorer open={workspaceOpen} onClose={() => setWorkspaceOpen(false)} />
    </div>
  );
}

export function ChatPage() {
  return (
    <ThemeProvider>
      <AIContextProvider>
        <ChatPageInner />
      </AIContextProvider>
    </ThemeProvider>
  );
}
