import { Injectable } from '@nestjs/common';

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

@Injectable()
export class GreetingsService {
  private count = 0;
  private readonly languages = new Map(LANGUAGES.map((l) => [l.code, l]));

  partOfDay(date: Date = new Date()): PartOfDay {
    const h = date.getHours();
    if (h < 12) return 'morning';
    if (h < 18) return 'afternoon';
    return 'evening';
  }

  greet(name?: string, lang?: string, date: Date = new Date()): GreetingResponse {
    this.count++;
    const l = this.languages.get(lang ?? '') ?? this.languages.get('en')!;
    const part = this.partOfDay(date);
    return {
      name: name?.trim() || 'friend',
      lang: l.code,
      partOfDay: part,
      greeting: l[part],
      hello: l.hello,
      time: date.toLocaleTimeString(l.code, { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      count: this.count,
    };
  }

  stats(): { total: number } {
    return { total: this.count };
  }
}
