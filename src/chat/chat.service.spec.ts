import { describe, it, expect } from 'vitest';
import { ChatService } from './chat.service.js';
import { ChatStore } from './chat.store.js';
import { MOCK_USERS } from './mock-users.js';

describe('ChatService (mocked users)', () => {
  const makeService = () => new ChatService(new ChatStore(':memory:'));
  const userIds = new Set(MOCK_USERS.map((u) => u.id));

  it('exposes the mocked users plus the visitor as a first-class user', () => {
    const svc = makeService();
    expect(svc.users()).toHaveLength(5);
    expect(svc.users().every((u) => userIds.has(u.id) || u.id === 'visitor')).toBe(true);
    expect(svc.users().at(-1)).toMatchObject({ id: 'visitor', name: 'You', avatar: '🙂' });
  });

  it('persists visitor messages and returns history oldest-first', () => {
    const svc = makeService();
    svc.recordVisitor('hello');
    svc.recordVisitor('hello again');
    const history = svc.history();
    expect(history.map((m) => m.text)).toEqual(['hello', 'hello again']);
    expect(history[0].author).toBe('visitor');
  });

  it('plans 1-2 distinct replies with valid users and non-empty text', () => {
    const svc = makeService();
    for (let i = 0; i < 25; i++) {
      const replies = svc.planReplies('  How are you?  ');
      expect(replies.length).toBeGreaterThanOrEqual(1);
      expect(replies.length).toBeLessThanOrEqual(2);

      const ids = replies.map((r) => r.user.id);
      expect(new Set(ids).size).toBe(ids.length); // distinct users
      for (const r of replies) {
        expect(userIds.has(r.user.id)).toBe(true);
        expect(r.text.length).toBeGreaterThan(0);
        // echo/question/hype styles quote the visitor's message; chill users may not
        if (r.user.style !== 'chill') {
          expect(r.text).toContain('How are you?');
        }
        expect(r.delayMs).toBeGreaterThanOrEqual(900);
      }
    }
  });

  it('records mock replies so they show up in history', () => {
    const svc = makeService();
    svc.recordVisitor('hi');
    const [reply] = svc.planReplies('hi');
    svc.recordMock(reply.user, reply.text);
    const history = svc.history();
    expect(history).toHaveLength(2);
    expect(history[1].author).toBe(reply.user.id);
    expect(history[1].name).toBe(reply.user.name);
  });

  it('builds a profile window payload from the store (identity + own data)', () => {
    const svc = makeService();
    svc.recordVisitor('hello');
    svc.recordVisitor('hello again');
    const p = svc.profile('visitor');
    expect(p).not.toBeNull();
    expect(p).toMatchObject({
      id: 'visitor',
      name: 'You',
      avatar: '🙂',
      isVisitor: true,
      messageCount: 2,
    });
    expect(p!.firstSeen).toBeLessThanOrEqual(p!.lastSeen!);
    expect(p!.style).toBeUndefined();
    expect(p!.recentMessages).toHaveLength(2);
    expect(p!.recentMessages[0].text).toBe('hello'); // oldest first
  });

  it('returns profile data for mocked users too, including their style', () => {
    const svc = makeService();
    svc.recordVisitor('hi');
    const [reply] = svc.planReplies('hi');
    svc.recordMock(reply.user, reply.text);
    const p = svc.profile(reply.user.id);
    expect(p).toMatchObject({
      id: reply.user.id,
      name: reply.user.name,
      isVisitor: false,
      messageCount: 1,
    });
    expect(p!.style).toBe(reply.user.style);
  });

  it('returns null for an unknown user id', () => {
    const svc = makeService();
    expect(svc.profile('nobody')).toBeNull();
  });
});
