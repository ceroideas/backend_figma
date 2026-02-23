import type { Thread, FeedbackEvent } from './types';
import { getS3Config, s3Get, s3Put, s3List, s3Delete, prefixKey, type S3Config } from './s3';

/**
 * Conversation store with S3-backed persistence.
 * Falls back to in-memory when S3 is not configured.
 *
 * Thread metadata is stored at: threads/{threadId}/meta.json
 * Feedback is embedded in meta.json for simplicity.
 */

const memoryThreads = new Map<string, Thread>();

// S3 config (resolved once at startup)
const s3Config: S3Config | null = getS3Config();
const useS3 = s3Config !== null;
const THREAD_PREFIX = 'threads/';

// In-memory cache for S3-backed threads (avoids re-fetching on every call)
const threadCache = new Map<string, Thread>();
let threadListCacheTime = 0;
const CACHE_TTL_MS = 10_000; // 10s cache for list

// ---------------------------------------------------------------------------
// S3 helpers
// ---------------------------------------------------------------------------

function threadKey(id: string): string {
  return `${THREAD_PREFIX}${id}/meta.json`;
}

function threadToMeta(thread: Thread): string {
  // Store only metadata (no messages — client sends them via useChat transport)
  return JSON.stringify({
    id: thread.id,
    title: thread.title,
    createdAt: thread.createdAt,
    updatedAt: thread.updatedAt,
    messageCount: thread.messages.length,
    feedback: thread.feedback,
    componentStates: thread.componentStates,
  });
}

function metaToThread(json: string): Thread {
  const parsed = JSON.parse(json);
  return {
    id: parsed.id,
    title: parsed.title || 'New conversation',
    createdAt: parsed.createdAt || Date.now(),
    updatedAt: parsed.updatedAt || Date.now(),
    messages: [], // Messages come from client, not stored server-side
    componentStates: parsed.componentStates || {},
    feedback: parsed.feedback || [],
  };
}

async function s3SaveThread(thread: Thread): Promise<void> {
  if (!s3Config) return;
  const key = prefixKey(s3Config, threadKey(thread.id));
  await s3Put(s3Config, key, threadToMeta(thread));
  threadCache.set(thread.id, thread);
}

async function s3LoadThread(id: string): Promise<Thread | null> {
  if (!s3Config) return null;
  const cached = threadCache.get(id);
  if (cached) return cached;

  const key = prefixKey(s3Config, threadKey(id));
  const result = await s3Get(s3Config, key);
  if (!result) return null;

  const thread = metaToThread(result.content);
  threadCache.set(id, thread);
  return thread;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export function createThread(id: string, title?: string): Thread {
  const thread: Thread = {
    id,
    title: title || 'New conversation',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    messages: [],
    componentStates: {},
    feedback: [],
  };

  if (useS3) {
    threadCache.set(id, thread);
    // Fire-and-forget S3 write
    s3SaveThread(thread).catch(() => {});
  } else {
    memoryThreads.set(id, thread);
  }

  return thread;
}

export function getThread(id: string): Thread | undefined {
  if (useS3) {
    return threadCache.get(id);
  }
  return memoryThreads.get(id);
}

export function getOrCreateThread(id: string): Thread {
  const existing = getThread(id);
  if (existing) return existing;
  return createThread(id);
}

/**
 * Async version of getOrCreateThread — checks S3 before creating.
 */
export async function getOrCreateThreadAsync(id: string): Promise<Thread> {
  if (useS3) {
    const cached = threadCache.get(id);
    if (cached) return cached;
    const s3Thread = await s3LoadThread(id);
    if (s3Thread) return s3Thread;
  } else {
    const mem = memoryThreads.get(id);
    if (mem) return mem;
  }
  return createThread(id);
}

export async function listThreads(): Promise<Thread[]> {
  if (useS3 && s3Config) {
    // Use cache if fresh
    if (Date.now() - threadListCacheTime < CACHE_TTL_MS && threadCache.size > 0) {
      return Array.from(threadCache.values())
        .sort((a, b) => b.updatedAt - a.updatedAt);
    }

    try {
      const prefix = prefixKey(s3Config, THREAD_PREFIX);
      const items = await s3List(s3Config, prefix);

      // Each directory under threads/ is a thread ID
      const threadIds = items
        .filter(i => i.type === 'directory')
        .map(i => i.name);

      // Load each thread's meta (in parallel)
      const threads = await Promise.all(
        threadIds.map(async (id) => {
          try {
            return await s3LoadThread(id);
          } catch {
            return null;
          }
        }),
      );

      const valid = threads.filter((t): t is Thread => t !== null);
      threadListCacheTime = Date.now();
      return valid.sort((a, b) => b.updatedAt - a.updatedAt);
    } catch {
      // Fallback to cache
      return Array.from(threadCache.values())
        .sort((a, b) => b.updatedAt - a.updatedAt);
    }
  }

  return Array.from(memoryThreads.values())
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function deleteThread(id: string): Promise<boolean> {
  threadCache.delete(id);

  if (useS3 && s3Config) {
    try {
      const key = prefixKey(s3Config, threadKey(id));
      await s3Delete(s3Config, key);
      return true;
    } catch {
      return false;
    }
  }

  return memoryThreads.delete(id);
}

export function updateThreadTitle(id: string, title: string): void {
  const thread = useS3 ? threadCache.get(id) : memoryThreads.get(id);
  if (thread) {
    thread.title = title;
    thread.updatedAt = Date.now();

    if (useS3) {
      s3SaveThread(thread).catch(() => {});
    }
  }
}

export function addFeedback(threadId: string, feedback: FeedbackEvent): void {
  const thread = useS3 ? threadCache.get(threadId) : memoryThreads.get(threadId);
  if (thread) {
    thread.feedback.push(feedback);
    thread.updatedAt = Date.now();

    if (useS3) {
      s3SaveThread(thread).catch(() => {});
    }
  }
}

export function updateComponentState(
  threadId: string,
  componentId: string,
  state: Record<string, unknown>,
): void {
  const thread = useS3 ? threadCache.get(threadId) : memoryThreads.get(threadId);
  if (thread) {
    thread.componentStates[componentId] = {
      ...thread.componentStates[componentId],
      ...state,
    };
    thread.updatedAt = Date.now();

    if (useS3) {
      s3SaveThread(thread).catch(() => {});
    }
  }
}
