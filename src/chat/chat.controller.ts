import { Controller, Get, Query } from '@nestjs/common';
import { ChatService } from './chat.service.js';
import type { MockUser } from './mock-users.js';

@Controller('chat')
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  /** Message history (oldest first, most recent `limit`). */
  @Get('messages')
  messages(@Query('limit') limit?: string) {
    return this.chat.history(Math.min(Number(limit) || 50, 200));
  }

  /** The mocked participants. */
  @Get('users')
  users(): MockUser[] {
    return this.chat.users();
  }
}
