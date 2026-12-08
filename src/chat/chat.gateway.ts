import { Injectable } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service.js';
import { VISITOR } from './mock-users.js';

export interface ChatMessageEvent {
  author: string;
  name: string;
  avatar: string;
  text: string;
  createdAt: number;
}

@Injectable()
@WebSocketGateway({ cors: { origin: '*' } })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly online = new Set<string>();

  constructor(private readonly chat: ChatService) {}

  handleConnection(client: Socket): void {
    client.on('chat:send', (payload: { text?: string }) => this.onVisitorMessage(payload));
    client.on('disconnect', () => this.online.delete(client.id));
  }

  handleDisconnect(): void {
    // no-op; connection bookkeeping kept minimal for the demo
  }

  private onVisitorMessage(payload: { text?: string }): void {
    const text = String(payload?.text ?? '').trim().slice(0, 500);
    if (!text) return;

    // 1. persist + broadcast the visitor's message to everyone
    this.chat.recordVisitor(text);
    const visitorEvent: ChatMessageEvent = {
      author: VISITOR.id,
      name: VISITOR.name,
      avatar: VISITOR.avatar,
      text,
      createdAt: Date.now(),
    };
    this.server.emit('chat:message', visitorEvent);

    // 2. schedule the mocked users' typing indicators and replies
    for (const reply of this.chat.planReplies(text)) {
      const typingAt = Math.max(0, reply.delayMs - 700);

      setTimeout(() => {
        this.server.emit('chat:typing', { name: reply.user.name, typing: true });
      }, typingAt);

      setTimeout(() => {
        this.server.emit('chat:typing', { name: reply.user.name, typing: false });
        this.chat.recordMock(reply.user, reply.text);
        this.server.emit('chat:message', {
          author: reply.user.id,
          name: reply.user.name,
          avatar: reply.user.avatar,
          text: reply.text,
          createdAt: Date.now(),
        } satisfies ChatMessageEvent);
      }, reply.delayMs);
    }
  }
}
