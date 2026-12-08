import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { ChatService, type UserProfile } from './chat.service.js';
import type { ChatUserIdentity } from './mock-users.js';

@Controller('chat')
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  /** Message history (oldest first, most recent `limit`). */
  @Get('messages')
  messages(@Query('limit') limit?: string) {
    return this.chat.history(Math.min(Number(limit) || 50, 200));
  }

  /** Every chat user: the mocked participants plus the visitor. */
  @Get('users')
  users(): ChatUserIdentity[] {
    return this.chat.users();
  }

  /** A single user's profile window: identity + their own message data. */
  @Get('users/:id/profile')
  profile(@Param('id') id: string): UserProfile {
    const profile = this.chat.profile(id);
    if (!profile) throw new NotFoundException(`Unknown chat user: ${id}`);
    return profile;
  }
}
