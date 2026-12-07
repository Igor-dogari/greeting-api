import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module.js';

describe('Greetings API (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /health', async () => {
    const res = await request(app.getHttpServer()).get('/health').expect(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /greetings?name=Igor&lang=ro returns a localized greeting', async () => {
    const res = await request(app.getHttpServer())
      .get('/greetings?name=Igor&lang=ro')
      .expect(200);
    expect(res.body.name).toBe('Igor');
    expect(res.body.lang).toBe('ro');
    expect(['Bună dimineața', 'Bună ziua', 'Bună seara']).toContain(res.body.greeting);
    expect(res.body.count).toBeGreaterThanOrEqual(1);
  });
});
