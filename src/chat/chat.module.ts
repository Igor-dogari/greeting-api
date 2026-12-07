import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller.js';
import { ChatService } from './chat.service.js';
import { ChatStore } from './chat.store.js';
import { ChatGateway } from './chat.gateway.js';

@Module({
  controllers: [ChatController],
  providers: [
    ChatService,
    ChatGateway,
    {
      provide: ChatStore,
      useFactory: () => new ChatStore(process.env.CHAT_DB_PATH ?? 'data/chat.db'),
    },
  ],
})
export class ChatModule {}
