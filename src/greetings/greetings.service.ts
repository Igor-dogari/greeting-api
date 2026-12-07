import { Injectable } from '@nestjs/common';
import { GreetingsStore, type GreetingRow } from './greetings.store.js';

export interface GreetingLanguage {
  code: string;
  label: string;
  flag: string;
  morning: string;
  afternoon: string;
  evening: string;
  hello: string;
}

/** Mirrors the frontend language table so both sides agree on wording. */
export const LANGUAGES: GreetingLanguage[] = [
  { code: 'en', label: 'English', flag: '🇬🇧', morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening', hello: 'Hello' },
  { code: 'ro', label: 'Română', flag: '🇲🇩', morning: 'Bună dimineața', afternoon: 'Bună ziua', evening: 'Bună seara', hello: 'Salut' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺', morning: 'Доброе утро', afternoon: 'Добрый день', evening: 'Добрый вечер', hello: 'Привет' },
  { code: 'fr', label: 'Français', flag: '🇫🇷', morning: 'Bonjour', afternoon: 'Bon après-midi', evening: 'Bonsoir', hello: 'Salut' },
  { code: 'es', label: 'Español', flag: '🇪🇸', morning: 'Buenos días', afternoon: 'Buenas tardes', evening: 'Buenas noches', hello: 'Hola' },
];

export type PartOfDay = 'morning' | 'afternoon' | 'evening';

export interface GreetingResponse {
  name: string;
  lang: string;
  partOfDay: PartOfDay;
  greeting: string;
  hello: string;
  time: string;
  count: number;
}

export interface GreetingsStats {
  total: number;
  recent: GreetingRow[];
}

@Injectable()
export class GreetingsService {
  private readonly languages = new Map(LANGUAGES.map((l) => [l.code, l]));

  constructor(private readonly store: GreetingsStore) {}

  partOfDay(date: Date = new Date()): PartOfDay {
    const h = date.getHours();
    if (h < 12) return 'morning';
    if (h < 18) return 'afternoon';
    return 'evening';
  }

  greet(name?: string, lang?: string, date: Date = new Date()): GreetingResponse {
    const l = this.languages.get(lang ?? '') ?? this.languages.get('en')!;
    const part = this.partOfDay(date);
    const greeting = l[part];
    const resolvedName = name?.trim() || 'friend';

    // Persist every served greeting, then report the running total.
    this.store.insert({
      name: resolvedName,
      lang: l.code,
      partOfDay: part,
      greeting,
      createdAt: date.getTime(),
    });

    return {
      name: resolvedName,
      lang: l.code,
      partOfDay: part,
      greeting,
      hello: l.hello,
      time: date.toLocaleTimeString(l.code, { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      count: this.store.count(),
    };
  }

  stats(): GreetingsStats {
    return { total: this.store.count(), recent: this.store.recent(5) };
  }

}
