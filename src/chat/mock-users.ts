export type ReplyStyle = 'hype' | 'chill' | 'question' | 'echo';

export interface MockUser {
  id: string;
  name: string;
  avatar: string;
  style: ReplyStyle;
}

/** The mocked chat participants. */
export const MOCK_USERS: MockUser[] = [
  { id: 'aria', name: 'Aria', avatar: '🦊', style: 'hype' },
  { id: 'bruno', name: 'Bruno', avatar: '🐻', style: 'chill' },
  { id: 'chichi', name: 'Chichi', avatar: '🐸', style: 'question' },
  { id: 'dmitri', name: 'Dmitri', avatar: '🤖', style: 'echo' },
];
