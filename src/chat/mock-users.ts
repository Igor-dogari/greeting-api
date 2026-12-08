export type ReplyStyle = 'hype' | 'chill' | 'question' | 'echo';

/** Identity shared by every chat user — mocked participants and the visitor. */
export interface ChatUserIdentity {
  id: string;
  name: string;
  avatar: string;
}

export interface MockUser extends ChatUserIdentity {
  style: ReplyStyle;
}

/** The visitor's identity — a first-class user with their own profile window. */
export const VISITOR: ChatUserIdentity = { id: 'visitor', name: 'You', avatar: '🙂' };

/** The mocked chat participants. */
export const MOCK_USERS: MockUser[] = [
  { id: 'aria', name: 'Aria', avatar: '🦊', style: 'hype' },
  { id: 'bruno', name: 'Bruno', avatar: '🐻', style: 'chill' },
  { id: 'chichi', name: 'Chichi', avatar: '🐸', style: 'question' },
  { id: 'dmitri', name: 'Dmitri', avatar: '🤖', style: 'echo' },
];