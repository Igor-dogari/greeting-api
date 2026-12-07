export interface GreetingLanguage {
    code: string;
    label: string;
    flag: string;
    morning: string;
    afternoon: string;
    evening: string;
    hello: string;
}
export declare const LANGUAGES: GreetingLanguage[];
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
export declare class GreetingsService {
    private count;
    private readonly languages;
    partOfDay(date?: Date): PartOfDay;
    greet(name?: string, lang?: string, date?: Date): GreetingResponse;
    stats(): {
        total: number;
    };
}
