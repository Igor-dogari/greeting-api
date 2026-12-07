import { Module } from '@nestjs/common';
import { GreetingsController } from './greetings.controller.js';
import { GreetingsService } from './greetings.service.js';
import { GreetingsStore } from './greetings.store.js';
import { GreetingsGateway } from './greetings.gateway.js';

@Module({
  controllers: [GreetingsController],
  providers: [
    GreetingsService,
    GreetingsGateway,
    {
      provide: GreetingsStore,
      useFactory: () => new GreetingsStore(process.env.DB_PATH ?? 'data/greetings.db'),
    },
  ],
})
export class GreetingsModule {}
