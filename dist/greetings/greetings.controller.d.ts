import { GreetingsService, type GreetingLanguage } from './greetings.service.js';
import { GreetingsGateway } from './greetings.gateway.js';
export declare class GreetingsController {
    private readonly greetings;
    private readonly gateway;
    constructor(greetings: GreetingsService, gateway: GreetingsGateway);
    health(): {
        status: string;
        service: string;
        uptime: number;
    };
    languages(): GreetingLanguage[];
    greet(name?: string, lang?: string): import("./greetings.service.js").GreetingResponse;
    stats(): import("./greetings.service.js").GreetingsStats;
}
