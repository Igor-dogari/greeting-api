import { Injectable } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer, OnGatewayConnection } from '@nestjs/websockets';
import { Server } from 'socket.io';
import type { GreetingRow } from './greetings.store.js';

export interface GreetingsUpdate {
  total: number;
  recent: GreetingRow[];
}

@Injectable()
@WebSocketGateway({ cors: { origin: '*' } })
export class GreetingsGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  private latest: GreetingsUpdate = { total: 0, recent: [] };

  /** Send the current stats to every newly connected client. */
  handleConnection(): void {
    this.server.emit('greetings:update', this.latest);
  }

  /** Broadcast updated stats to all connected clients. */
  broadcast(update: GreetingsUpdate): void {
    this.latest = update;
    this.server.emit('greetings:update', update);
  }
}
