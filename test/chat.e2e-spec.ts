import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module.js';
import { ChatService } from './../src/chat/chat.service.js';

// Isolate e2e runs from the dev database and from each other: in-memory SQLite.
process.env.DB_PATH = ':memory:';
process.env.CHAT_DB_PATH = ':memory:';

describe('Chat API (e2e)', () => {
  let app: INestApplication;
  let chat: ChatService;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
    chat = moduleFixture.get(ChatService);
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /chat/users lists every user, including the visitor', async () => {
    const res = await request(app.getHttpServer()).get('/chat/users').expect(200);
    expect(res.body).toHaveLength(5);
    expect(res.body.map((u: { id: string }) => u.id)).toContain('visitor');
  });

  it("GET /chat/users/:id/profile returns the user's own data", async () => {
    chat.recordVisitor('hello');
    chat.recordVisitor('hello again');
    const res = await request(app.getHttpServer()).get('/chat/users/visitor/profile').expect(200);
    expect(res.body).toMatchObject({
      id: 'visitor',
      name: 'You',
      avatar: '🙂',
      isVisitor: true,
      messageCount: 2,
    });
    expect(res.body.firstSeen).toBeLessThanOrEqual(res.body.lastSeen);
    expect(res.body.recentMessages).toHaveLength(2);
    expect(res.body.recentMessages[0].text).toBe('hello'); // oldest first
  });

  it('GET /chat/users/:id/profile 404s for unknown users', async () => {
    await request(app.getHttpServer()).get('/chat/users/nobody/profile').expect(404);
  });
});