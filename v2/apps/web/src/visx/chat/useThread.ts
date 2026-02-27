import { useState, useEffect, useCallback } from 'react';

interface ThreadSummary {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messageCount: number;
}

const STORAGE_KEY = 'anlak-active-thread';

export function useThread() {
  const [threads, setThreads] = useState<ThreadSummary[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(STORAGE_KEY);
  });

  // Persist active thread to localStorage
  useEffect(() => {
    if (activeThreadId) {
      localStorage.setItem(STORAGE_KEY, activeThreadId);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [activeThreadId]);

  const fetchThreads = useCallback(async () => {
    try {
      const res = await fetch('/api/threads');
      if (res.ok) {
        const data = await res.json();
        const list: ThreadSummary[] = data.threads;
        setThreads(list);
        return list;
      }
    } catch {
      // API unavailable — keep empty
    }
    return null;
  }, []);

  // Load threads on mount and validate stored activeThreadId
  useEffect(() => {
    fetchThreads().then(list => {
      if (!list) return;
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && !list.some(t => t.id === stored)) {
        // Stale thread ID — clear it
        setActiveThreadId(null);
      }
    });
  }, [fetchThreads]);

  const createThread = useCallback(async (title?: string) => {
    try {
      const res = await fetch('/api/threads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      });
      if (res.ok) {
        const data = await res.json();
        setActiveThreadId(data.id);
        await fetchThreads();
        return data.id as string;
      }
    } catch {
      // Fall back to client-side ID
    }
    const fallbackId = crypto.randomUUID();
    setActiveThreadId(fallbackId);
    return fallbackId;
  }, [fetchThreads]);

  const switchThread = useCallback((threadId: string) => {
    setActiveThreadId(threadId);
  }, []);

  const deleteThread = useCallback(async (threadId: string) => {
    try {
      await fetch(`/api/threads?id=${threadId}`, { method: 'DELETE' });
    } catch {
      // ignore
    }
    if (activeThreadId === threadId) {
      setActiveThreadId(null);
    }
    await fetchThreads();
  }, [activeThreadId, fetchThreads]);

  const renameThread = useCallback(async (threadId: string, title: string) => {
    try {
      await fetch('/api/threads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: threadId, title }),
      });
      await fetchThreads();
    } catch {
      // ignore
    }
  }, [fetchThreads]);

  return {
    threads,
    activeThreadId,
    createThread,
    switchThread,
    deleteThread,
    renameThread,
    refreshThreads: fetchThreads,
  };
}
