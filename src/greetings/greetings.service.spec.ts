import { describe, it, expect } from 'vitest';
import { GreetingsService } from './greetings.service.js';
import { GreetingsStore } from './greetings.store.js';

describe('GreetingsService (SQLite-backed)', () => {
  const at = (h: number) => new Date(2026, 0, 1, h, 30, 0);
  const makeService = () => new GreetingsService(new GreetingsStore(':memory:'));

  it('picks the right part of day', () => {
    const svc = makeService();
    expect(svc.partOfDay(at(8))).toBe('morning');
    expect(svc.partOfDay(at(13))).toBe('afternoon');
    expect(svc.partOfDay(at(22))).toBe('evening');
  });

  it('greets by language and falls back to English for unknown langs', () => {
    const svc = makeService();
    expect(svc.greet('Igor', 'ro', at(9)).greeting).toBe('Bună dimineața');
    expect(svc.greet(undefined, 'xx', at(9)).name).toBe('friend');
    expect(svc.greet('  Igor  ', 'en', at(9)).greeting).toBe('Good morning');
  });

  it('persists greetings to SQLite and reports totals', () => {
    const svc = makeService();
    expect(svc.greet('Igor', 'en', at(9)).count).toBe(1);
    expect(svc.greet('Maria', 'es', at(9)).count).toBe(2);
    const stats = svc.stats();
    expect(stats.total).toBe(2);
    // most recent first
    expect(stats.recent[0].name).toBe('Maria');
    expect(stats.recent[1].name).toBe('Igor');
  });
});
