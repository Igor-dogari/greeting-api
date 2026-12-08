import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export interface ChatMessageRow {
  id: number;
  author: string;
  name: string;
  avatar: string;
  text: string;
  createdAt: number;
}

/** Persistence for chat messages (Node's built-in SQLite — no native deps). */
export class ChatStore {
  private readonly db: DatabaseSync;

  constructor(path = 'data/chat.db') {
    if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
    this.db = new DatabaseSync(path);
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS chat_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        author TEXT NOT NULL,
        name TEXT NOT NULL,
        avatar TEXT NOT NULL,
        text TEXT NOT NULL,
        created_at INTEGER NOT NULL
      )
    `);
  }

  insert(message: Omit<ChatMessageRow, 'id'>): ChatMessageRow {
    const result = this.db
      .prepare('INSERT INTO chat_messages (author, name, avatar, text, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(message.author, message.name, message.avatar, message.text, message.createdAt);
    return { id: Number(result.lastInsertRowid), ...message };
  }

  /** Most recent `limit` messages, oldest first. */
  history(limit = 50): ChatMessageRow[] {
    const rows = this.db
      .prepare(
        'SELECT id, author, name, avatar, text, created_at AS createdAt FROM chat_messages ORDER BY id DESC LIMIT ?',
      )
      .all(limit) as unknown as ChatMessageRow[];
    return rows.reverse();
  }

  /** Aggregate stats for one author: how many messages, first and last seen. */
  stats(author: string): { count: number; firstSeen: number | null; lastSeen: number | null } {
    const row = this.db
      .prepare(
        'SELECT COUNT(*) AS count, MIN(created_at) AS firstSeen, MAX(created_at) AS lastSeen FROM chat_messages WHERE author = ?',
      )
      .get(author) as
      | { count: number | bigint; firstSeen: number | bigint | null; lastSeen: number | bigint | null }
      | undefined;
    return {
      count: Number(row?.count ?? 0),
      firstSeen: row?.firstSeen == null ? null : Number(row.firstSeen),
      lastSeen: row?.lastSeen == null ? null : Number(row.lastSeen),
    };
  }

  /** The most recent `limit` messages by one author, oldest first. */
  recentByAuthor(author: string, limit = 5): ChatMessageRow[] {
    const rows = this.db
      .prepare(
        'SELECT id, author, name, avatar, text, created_at AS createdAt FROM chat_messages WHERE author = ? ORDER BY id DESC LIMIT ?',
      )
      .all(author, limit) as unknown as ChatMessageRow[];
    return rows.reverse();
  }

  close(): void {
    this.db.close();
  }
}
