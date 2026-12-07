import { Injectable } from '@nestjs/common';
import { ChatStore, type ChatMessageRow } from './chat.store.js';
import { MOCK_USERS, type MockUser } from './mock-users.js';

export interface ScheduledReply {
  user: MockUser;
  text: string;
  delayMs: number;
}

/** Template replies per personality style; {text} is replaced with the visitor's message. */
const TEMPLATES: Record<MockUser['style'], string[]> = {
  hype: [
    'Whoa, "{text}" — absolutely amazing! 🔥',
    'Love the energy of "{text}"! ✨',
    '"{text}"?? Incredible. Never change!',
  ],
  chill: ['nice.', 'cool cool 👌', 'mhm, sounds good to me', '"{text}" — fair enough'],
  question: [
    'Interesting — what made you type "{text}"?',
    'Hmm, "{text}"… does that mean anything?',
    'Wait, why "{text}"? Asking for a friend 🐸',
  ],
  echo: ['You said: "{text}"', '"{text}" … echo echo 🤖', 'Received: {text}'],
};

@Injectable()
export class ChatService {
  constructor(private readonly store: ChatStore) {}

  history(limit = 50): ChatMessageRow[] {
    return this.store.history(limit);
  }

  users(): MockUser[] {
    return MOCK_USERS;
  }

  recordVisitor(text: string): ChatMessageRow {
    return this.store.insert({ author: 'visitor', name: 'You', avatar: '🙂', text, createdAt: Date.now() });
  }

  recordMock(user: MockUser, text: string): ChatMessageRow {
    return this.store.insert({
      author: user.id,
      name: user.name,
      avatar: user.avatar,
      text,
      createdAt: Date.now(),
    });
  }

  /**
   * Decide which mocked users respond to a visitor message, what they say,
   * and when (staggered random delays). Pure — scheduling is the gateway's job.
   */
  planReplies(visitorText: string, random: () => number = Math.random): ScheduledReply[] {
    const text = visitorText.trim().slice(0, 200);
    const count = random() < 0.45 ? 2 : 1;

    // pick `count` distinct users at random
    const pool = [...MOCK_USERS];
    const picked: MockUser[] = [];
    for (let i = 0; i < count && pool.length > 0; i++) {
      const idx = Math.floor(random() * pool.length);
      picked.push(pool.splice(idx, 1)[0]);
    }

    return picked.map((user, i) => {
      const templates = TEMPLATES[user.style];
      const template = templates[Math.floor(random() * templates.length)];
      return {
        user,
        text: template.replaceAll('{text}', text),
        delayMs: 900 + Math.floor(random() * 1800) + i * 700,
      };
    });
  }
}
