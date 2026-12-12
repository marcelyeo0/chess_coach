import { describe, expect, it } from 'vitest';
import { migrate, openDatabase } from './database';

describe('database', () => {
  it('creates every table with a user_id column', () => {
    const db = openDatabase(':memory:');
    for (const table of ['games', 'moves', 'reviews', 'llm_calls', 'settings', 'coach_cache']) {
      const columns = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
      expect(columns.map((c) => c.name)).toContain('user_id');
    }
  });

  it('applies each migration once', () => {
    const db = openDatabase(':memory:');
    expect(migrate(db)).toEqual([]);
    const extra = [{ version: 2, name: 'extra', sql: 'CREATE TABLE extra (id INTEGER)' }];
    expect(migrate(db, extra)).toEqual([2]);
    expect(migrate(db, extra)).toEqual([]);
    const versions = db.prepare('SELECT version FROM schema_migrations ORDER BY version').all();
    expect(versions).toEqual([{ version: 1 }, { version: 2 }]);
  });

  it('rolls back a failing migration', () => {
    const db = openDatabase(':memory:');
    const broken = [{ version: 3, name: 'broken', sql: 'CREATE TABLE ok (id INTEGER); NOPE;' }];
    expect(() => migrate(db, broken)).toThrow();
    const table = db.prepare("SELECT name FROM sqlite_master WHERE name = 'ok'").get();
    expect(table).toBeUndefined();
  });
});
