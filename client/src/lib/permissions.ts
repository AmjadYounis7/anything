import type { RoomRole } from './types';

/**
 * Room permissions, straight from the requirements (section 3, room roles).
 * Every screen asks `can(role, action)` instead of checking roles itself,
 * so the API and the UI stay in step when the table changes.
 */
export type RoomAction =
  | 'read'
  | 'chat'
  | 'edit'
  | 'save'
  | 'comment'
  | 'requestReview'
  | 'manageMembers'
  | 'manageRoom';

const TABLE: Record<RoomAction, RoomRole[]> = {
  read: ['owner', 'editor', 'guest'],
  chat: ['owner', 'editor'],
  edit: ['owner', 'editor'],
  save: ['owner', 'editor'],
  // Not in the table: guests "read reviews, but cannot edit", so commenting follows editing.
  comment: ['owner', 'editor'],
  requestReview: ['owner', 'editor'],
  manageMembers: ['owner'],
  manageRoom: ['owner'],
};

export function can(role: RoomRole | undefined, action: RoomAction): boolean {
  return !!role && TABLE[action].includes(role);
}

export const ROLE_LABEL: Record<RoomRole, string> = {
  owner: 'Owner',
  editor: 'Editor',
  guest: 'Guest',
};

/** Plain-language summary shown wherever someone picks or accepts a role. */
export const ROLE_SUMMARY: Record<RoomRole, string> = {
  owner: 'Edits code, chats, invites people, changes roles, and edits or deletes the room.',
  editor: 'Edits and saves code, comments on lines and chats.',
  guest: 'Watches the code live and reads comments and chat, but can’t edit or send messages.',
};
