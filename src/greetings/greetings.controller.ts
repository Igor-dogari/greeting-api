import { Controller, Get, Query } from '@nestjs/common';
import { GreetingsService } from './greetings.service.js';

@Controller()
export class GreetingsController {
  constructor(private readonly greetings: GreetingsService) {}

  @Get('health')
  health() {
    return { status: 'ok', service: 'greeting-api', uptime: process.uptime() };
  }

  @Get('greetings')
  greet(@Query('name') name?: string, @Query('lang') lang?: string) {
    return this.greetings.greet(name, lang);
  }

  @Get('greetings/stats')
  stats() {
    return this.greetings.stats();
  }
}
