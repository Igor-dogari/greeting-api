import { Controller, Get, Query } from '@nestjs/common';
import { GreetingsService } from './greetings.service.js';
import { GreetingsGateway } from './greetings.gateway.js';

@Controller()
export class GreetingsController {
  constructor(
    private readonly greetings: GreetingsService,
    private readonly gateway: GreetingsGateway,
  ) {}

  @Get('health')
  health() {
    return { status: 'ok', service: 'greeting-api', uptime: process.uptime() };
  }

  @Get('greetings')
  greet(@Query('name') name?: string, @Query('lang') lang?: string) {
    const response = this.greetings.greet(name, lang);
    // Push live stats to every connected WebSocket client.
    this.gateway.broadcast(this.greetings.stats());
    return response;
  }

  @Get('greetings/stats')
  stats() {
    return this.greetings.stats();
  }
}
