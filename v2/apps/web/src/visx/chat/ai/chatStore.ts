/**
 * Chat persistence in PostgreSQL.
 * Stores thread metadata + message parts (JSONB) so sessions survive reloads.
 *
 * NOTE: Server-side only (Astro SSR API routes).
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { getPool, isDatabaseEnabled } from './database';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface DbThread {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messageCount: number;
}

export interface DbMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  parts: any[];
}

// ---------------------------------------------------------------------------
// Thread CRUD
// ---------------------------------------------------------------------------

export async function dbCreateThread(id: string, title: string): Promise<void> {
  if (!isDatabaseEnabled()) return;
  try {
    const pool = await getPool();
    const now = Date.now();
    await pool.query(
      `INSERT INTO chat_threads (id, title, created_at, updated_at)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (id) DO NOTHING`,
      [id, title, now, now],
    );
  } catch (err) {
    console.error('[chatStore] createThread failed:', err);
  }
}

export async function dbListThreads(limit = 50): Promise<DbThread[]> {
  if (!isDatabaseEnabled()) return [];
  try {
    const pool = await getPool();
    const result = await pool.query(
      `SELECT id, title, created_at, updated_at, message_count
       FROM chat_threads
       ORDER BY updated_at DESC
       LIMIT $1`,
      [limit],
    );
    return result.rows.map((r: any) => ({
      id: r.id,
      title: r.title,
      createdAt: Number(r.created_at),
      updatedAt: Number(r.updated_at),
      messageCount: Number(r.message_count),
    }));
  } catch (err) {
    console.error('[chatStore] listThreads failed:', err);
    return [];
  }
}

export async function dbDeleteThread(id: string): Promise<boolean> {
  if (!isDatabaseEnabled()) return false;
  try {
    const pool = await getPool();
    const result = await pool.query('DELETE FROM chat_threads WHERE id = $1', [id]);
    return (result.rowCount ?? 0) > 0;
  } catch (err) {
    console.error('[chatStore] deleteThread failed:', err);
    return false;
  }
}

export async function dbRenameThread(id: string, title: string): Promise<void> {
  if (!isDatabaseEnabled()) return;
  try {
    const pool = await getPool();
    await pool.query(
      `UPDATE chat_threads SET title = $1, updated_at = $2 WHERE id = $3`,
      [title, Date.now(), id],
    );
  } catch (err) {
    console.error('[chatStore] renameThread failed:', err);
  }
}

// ---------------------------------------------------------------------------
// Message persistence
// ---------------------------------------------------------------------------

export async function dbSaveMessages(
  threadId: string,
  messages: Array<{ id: string; role: string; parts?: any[] }>,
): Promise<void> {
  if (!isDatabaseEnabled()) return;
  try {
    const pool = await getPool();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const now = Date.now();

      for (let i = 0; i < messages.length; i++) {
        const msg = messages[i];
        await client.query(
          `INSERT INTO chat_messages (id, thread_id, role, parts, seq, created_at)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (thread_id, id) DO UPDATE SET parts = $4, seq = $5`,
          [msg.id, threadId, msg.role, JSON.stringify(msg.parts ?? []), i, now],
        );
      }

      // Update thread metadata
      await client.query(
        `UPDATE chat_threads SET updated_at = $1, message_count = $2 WHERE id = $3`,
        [now, messages.length, threadId],
      );

      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('[chatStore] saveMessages failed:', err);
  }
}

export async function dbGetMessages(threadId: string): Promise<DbMessage[]> {
  if (!isDatabaseEnabled()) return [];
  try {
    const pool = await getPool();
    const result = await pool.query(
      `SELECT id, role, parts FROM chat_messages
       WHERE thread_id = $1
       ORDER BY seq ASC`,
      [threadId],
    );
    return result.rows.map((r: any) => ({
      id: r.id,
      role: r.role,
      parts: typeof r.parts === 'string' ? JSON.parse(r.parts) : r.parts,
    }));
  } catch (err) {
    console.error('[chatStore] getMessages failed:', err);
    return [];
  }
}
