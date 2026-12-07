import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export interface GreetingRow {
  name: string;
  lang: string;
  partOfDay: string;
  greeting: string;
  createdAt: number;
}

/**
 * Thin persistence layer over Node's built-in SQLite (node:sqlite).
 * No native dependencies — DatabaseSync is part of the Node runtime.
 */
export class GreetingsStore {
  private readonly db: DatabaseSync;

  constructor(path = ':memory:') {
    if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
    this.db = new DatabaseSync(path);
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS greetings_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        lang TEXT NOT NULL,
        part_of_day TEXT NOT NULL,
        greeting TEXT NOT NULL,
        created_at INTEGER NOT NULL
      )
    `);
  }

  insert(row: GreetingRow): void {
    this.db
      .prepare('INSERT INTO greetings_log (name, lang, part_of_day, greeting, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(row.name, row.lang, row.partOfDay, row.greeting, row.createdAt);
  }

  count(): number {
    const row = this.db.prepare('SELECT COUNT(*) AS n FROM greetings_log').get() as { n: number | bigint };
    return Number(row.n);
  }

  recent(limit = 5): GreetingRow[] {
    return this.db
      .prepare(
        'SELECT name, lang, part_of_day AS partOfDay, greeting, created_at AS createdAt FROM greetings_log ORDER BY id DESC LIMIT ?',
      )
      .all(limit) as unknown as GreetingRow[];
  }

  close(): void {
    this.db.close();
  }
}
