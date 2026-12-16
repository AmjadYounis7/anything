/** Room roles from the requirements: the person who creates a room is its Owner. */
export type RoomRole = 'owner' | 'editor' | 'guest';

export type Language = 'TypeScript' | 'JavaScript' | 'Python' | 'Java' | 'C++';
export const LANGUAGES: Language[] = ['TypeScript', 'JavaScript', 'Python', 'Java', 'C++'];

export type Visibility = 'public' | 'private';

export interface User {
  id: string;
  username: string;
  email: string;
  /** Teammates can invite someone by email or by this chat id. */
  chatId: string;
  /** Presence color: used for this person's cursor, lines and comments. */
  color: string;
}

export interface Member {
  userId: string;
  role: RoomRole;
}

export interface Room {
  id: string;
  name: string;
  description: string;
  language: Language;
  visibility: Visibility;
  ownerId: string;
  members: Member[];
  /** For now a room holds one file (requirements, section 4.5). */
  fileName: string;
  code: string;
  updatedAt: string;
  savedAt: string;
  reviewRequest?: { byId: string; at: string };
}

export type InvitationStatus = 'pending' | 'accepted' | 'declined';

export interface Invitation {
  id: string;
  /** The link in the email: /invite/:token */
  token: string;
  /** The code in the email, typed on /join */
  code: string;
  roomId: string;
  invitedById: string;
  /** Email address or chat id the invitation was sent to. */
  sentTo: string;
  role: Exclude<RoomRole, 'owner'>;
  sentAt: string;
  status: InvitationStatus;
}

export interface LineComment {
  id: string;
  roomId: string;
  line: number;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  userId: string;
  roomId: string;
  text: string;
  at: string;
}
