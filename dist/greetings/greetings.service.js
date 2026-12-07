var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable } from '@nestjs/common';
export const LANGUAGES = [
    { code: 'en', label: 'English', flag: '🇬🇧', morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening', hello: 'Hello' },
    { code: 'ro', label: 'Română', flag: '🇲🇩', morning: 'Bună dimineața', afternoon: 'Bună ziua', evening: 'Bună seara', hello: 'Salut' },
    { code: 'ru', label: 'Русский', flag: '🇷🇺', morning: 'Доброе утро', afternoon: 'Добрый день', evening: 'Добрый вечер', hello: 'Привет' },
    { code: 'fr', label: 'Français', flag: '🇫🇷', morning: 'Bonjour', afternoon: 'Bon après-midi', evening: 'Bonsoir', hello: 'Salut' },
    { code: 'es', label: 'Español', flag: '🇪🇸', morning: 'Buenos días', afternoon: 'Buenas tardes', evening: 'Buenas noches', hello: 'Hola' },
];
let GreetingsService = class GreetingsService {
    count = 0;
    languages = new Map(LANGUAGES.map((l) => [l.code, l]));
    partOfDay(date = new Date()) {
        const h = date.getHours();
        if (h < 12)
            return 'morning';
        if (h < 18)
            return 'afternoon';
        return 'evening';
    }
    greet(name, lang, date = new Date()) {
        this.count++;
        const l = this.languages.get(lang ?? '') ?? this.languages.get('en');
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
    stats() {
        return { total: this.count };
    }
};
GreetingsService = __decorate([
    Injectable()
], GreetingsService);
export { GreetingsService };
//# sourceMappingURL=greetings.service.js.map