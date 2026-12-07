import { describe, it, expect } from 'vitest';
import { GreetingsService } from './greetings.service.js';

describe('GreetingsService', () => {
  const at = (h: number) => new Date(2026, 0, 1, h, 30, 0);

  it('picks the right part of day', () => {
    const svc = new GreetingsService();
    expect(svc.partOfDay(at(8))).toBe('morning');
    expect(svc.partOfDay(at(13))).toBe('afternoon');
    expect(svc.partOfDay(at(22))).toBe('evening');
  });

  it('greets by language and falls back to English for unknown langs', () => {
    const svc = new GreetingsService();
    expect(svc.greet('Igor', 'ro', at(9)).greeting).toBe('Bună dimineața');
    expect(svc.greet(undefined, 'xx', at(9)).name).toBe('friend');
    expect(svc.greet('  Igor  ', 'en', at(9)).greeting).toBe('Good morning');
  });

  it('counts greetings', () => {
    const svc = new GreetingsService();
    svc.greet();
    svc.greet();
    expect(svc.stats().total).toBe(2);
  });
});
