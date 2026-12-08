import { Injectable } from '@nestjs/common';
import { ChatStore, type ChatMessageRow } from './chat.store.js';
import { MOCK_USERS, VISITOR, type ChatUserIdentity, type MockUser } from './mock-users.js';

export interface ScheduledReply {
  user: MockUser;
  text: string;
  delayMs: number;
}

/** Profile-window payload: a user's identity plus their own data from the message store. */
export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  /** Reply style — mocked participants only; the visitor has none. */
  style?: string;
  isVisitor: boolean;
  messageCount: number;
  firstSeen: number | null;
  lastSeen: number | null;
  /** The user's most recent messages, oldest first. */
  recentMessages: ChatMessageRow[];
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

  /** Every chat user: the mocked participants plus the visitor. */
  users(): ChatUserIdentity[] {
    return [...MOCK_USERS, VISITOR];
  }

  /**
   * A user's profile-window data: identity plus their own message stats, derived
   * from the store (the single source of truth). Null for unknown ids — the
   * controller maps that to a 404.
   */
  profile(id: string): UserProfile | null {
    const identity = this.users().find((u) => u.id === id);
    if (!identity) return null;
    const stats = this.store.stats(id);
    const style = (identity as MockUser).style;
    return {
      id: identity.id,
      name: identity.name,
      avatar: identity.avatar,
      ...(style ? { style } : {}),
      isVisitor: identity.id === VISITOR.id,
      messageCount: stats.count,
      firstSeen: stats.firstSeen,
      lastSeen: stats.lastSeen,
      recentMessages: this.store.recentByAuthor(id, 5),
    };
  }

  recordVisitor(text: string): ChatMessageRow {
    return this.store.insert({
      author: VISITOR.id,
      name: VISITOR.name,
      avatar: VISITOR.avatar,
      text,
      createdAt: Date.now(),
    });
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
