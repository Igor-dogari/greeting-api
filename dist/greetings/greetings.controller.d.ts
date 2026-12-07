import { GreetingsService } from './greetings.service.js';
export declare class GreetingsController {
    private readonly greetings;
    constructor(greetings: GreetingsService);
    health(): {
        status: string;
        service: string;
        uptime: number;
    };
    greet(name?: string, lang?: string): import("./greetings.service.js").GreetingResponse;
    stats(): {
        total: number;
    };
}
