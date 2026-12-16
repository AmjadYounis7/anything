import { useSyncExternalStore } from 'react';
import { ACTIVITY, COMMENTS, INVITATIONS, MESSAGES, PRESENCE, ROOMS, USERS } from './mock-data';
import type { ChatMessage, Invitation, Language, LineComment, Room, RoomRole, User, Visibility } from './types';

/**
 * In-memory stand-in for the Express + PostgreSQL API.
 *
 * Every function here maps to one endpoint the backend team will build
 * (see README, "Wiring the real API"). Reads wait a little so loading
 * states are visible; writes update the store and notify the screens.
 */

const state = {
  users: [...USERS],
  rooms: [...ROOMS],
  invitations: [...INVITATIONS],
  comments: [...COMMENTS],
  messages: [...MESSAGES],
  activity: [...ACTIVITY],
  version: 0,
};

const listeners = new Set<() => void>();
function commit() {
  state.version++;
  listeners.forEach((l) => l());
}

/** Re-render when the store changes. Screens read through the helpers below. */
export function useStoreVersion() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state.version,
  );
}

const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms));
const id = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
const now = () => new Date().toISOString();

export class ApiError extends Error {}

/* ---------- users ---------- */

export const userById = (uid: string): User | undefined => state.users.find((u) => u.id === uid);
export const userByLogin = (login: string) =>
  state.users.find((u) => u.email.toLowerCase() === login.toLowerCase() || u.chatId === login.toLowerCase());

export async function login(email: string, password: string): Promise<User> {
  await wait(500);
  const user = userByLogin(email);
  // Demo rule: any known email with a password of 8+ characters signs in.
  if (!user || password.length < 8) throw new ApiError('That email and password don’t match an account.');
  return user;
}

export async function register(username: string, email: string): Promise<User> {
  await wait(600);
  if (state.users.some((u) => u.email.toLowerCase() === email.toLowerCase()))
    throw new ApiError('An account with this email already exists. Log in instead.');
  if (state.users.some((u) => u.username.toLowerCase() === username.toLowerCase()))
    throw new ApiError('That username is taken. Try another.');
  const user: User = {
    id: id('u'), username, email,
    chatId: `${username.replace(/[^a-z0-9]/gi, '').toLowerCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
    color: PRESENCE[state.users.length % PRESENCE.length],
  };
  state.users.push(user);
  commit();
  return user;
}

export async function updateProfile(uid: string, patch: Pick<User, 'username' | 'email'>): Promise<User> {
  await wait(500);
  if (state.users.some((u) => u.id !== uid && u.username.toLowerCase() === patch.username.toLowerCase()))
    throw new ApiError('That username is taken. Try another.');
  if (state.users.some((u) => u.id !== uid && u.email.toLowerCase() === patch.email.toLowerCase()))
    throw new ApiError('Another account already uses this email.');
  const user = userById(uid)!;
  Object.assign(user, patch);
  commit();
  return { ...user };
}

export async function changePassword(current: string, next: string): Promise<void> {
  await wait(500);
  if (current.length < 8) throw new ApiError('Your current password is wrong.');
  if (current === next) throw new ApiError('Choose a password you haven’t used here.');
}

/* ---------- rooms ---------- */

export const roomById = (rid: string): Room | undefined => state.rooms.find((r) => r.id === rid);
export const roleIn = (room: Room | undefined, uid: string | undefined): RoomRole | undefined =>
  room?.members.find((m) => m.userId === uid)?.role;

export function myRooms(uid: string) {
  return state.rooms
    .filter((r) => r.members.some((m) => m.userId === uid))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function fetchRoom(rid: string): Promise<Room> {
  await wait();
  const room = roomById(rid);
  if (!room) throw new ApiError('This room doesn’t exist, or it was deleted.');
  return room;
}

export const PAGE_SIZE = 6;

export async function searchPublicRooms(q: string, language: Language | 'all', page: number) {
  await wait(300);
  const needle = q.trim().toLowerCase();
  const all = state.rooms
    .filter((r) => r.visibility === 'public')
    .filter((r) => language === 'all' || r.language === language)
    .filter((r) => !needle || r.name.toLowerCase().includes(needle) || r.description.toLowerCase().includes(needle))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const pages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
  return { rooms: all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: all.length, pages };
}

export interface RoomInput {
  name: string;
  description: string;
  language: Language;
  visibility: Visibility;
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'room';
const FILE: Record<Language, string> = { TypeScript: 'main.ts', JavaScript: 'main.js', Python: 'main.py', Java: 'Main.java', 'C++': 'main.cpp' };
const COMMENT: Record<Language, string> = { TypeScript: '//', JavaScript: '//', Python: '#', Java: '//', 'C++': '//' };

export async function createRoom(uid: string, input: RoomInput): Promise<Room> {
  await wait(600);
  let rid = slug(input.name);
  while (roomById(rid)) rid += '-2';
  const room: Room = {
    id: rid, ...input, ownerId: uid, members: [{ userId: uid, role: 'owner' }],
    fileName: FILE[input.language], code: `${COMMENT[input.language]} ${input.name}\n`,
    updatedAt: now(), savedAt: now(),
  };
  state.rooms.unshift(room);
  state.activity.unshift({ id: id('a'), userId: uid, roomId: rid, text: 'created', at: now() });
  commit();
  return room;
}

export async function updateRoom(rid: string, input: RoomInput): Promise<Room> {
  await wait(500);
  const room = roomById(rid);
  if (!room) throw new ApiError('This room doesn’t exist, or it was deleted.');
  Object.assign(room, input, { updatedAt: now() });
  commit();
  return room;
}

export async function deleteRoom(rid: string): Promise<void> {
  await wait(500);
  state.rooms = state.rooms.filter((r) => r.id !== rid);
  state.invitations = state.invitations.filter((i) => i.roomId !== rid);
  state.activity = state.activity.filter((a) => a.roomId !== rid);
  commit();
}

export async function saveCode(rid: string, code: string): Promise<string> {
  await wait(450);
  const room = roomById(rid)!;
  room.code = code;
  room.savedAt = room.updatedAt = now();
  commit();
  return room.savedAt;
}

export async function requestReview(rid: string, uid: string): Promise<void> {
  await wait(400);
  const room = roomById(rid)!;
  room.reviewRequest = { byId: uid, at: now() };
  state.activity.unshift({ id: id('a'), userId: uid, roomId: rid, text: 'asked for a review of', at: now() });
  commit();
}

/** Rooms where someone else asked for a review and the user can comment. */
export function pendingReviews(uid: string) {
  return state.rooms.filter(
    (r) => r.reviewRequest && r.reviewRequest.byId !== uid &&
      r.members.some((m) => m.userId === uid && m.role !== 'guest'),
  );
}

/* ---------- members & invitations ---------- */

export async function changeRole(rid: string, uid: string, role: Exclude<RoomRole, 'owner'>) {
  await wait(300);
  const m = roomById(rid)?.members.find((x) => x.userId === uid);
  if (m) m.role = role;
  commit();
}

export async function removeMember(rid: string, uid: string) {
  await wait(300);
  const room = roomById(rid);
  if (room) room.members = room.members.filter((m) => m.userId !== uid);
  commit();
}

export const invitationsFor = (u: User) =>
  state.invitations.filter((i) => i.status === 'pending' && (i.sentTo === u.email || i.sentTo === u.chatId));
export const invitationsForRoom = (rid: string) => state.invitations.filter((i) => i.roomId === rid && i.status === 'pending');

const code4 = () => Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X');

export async function invite(rid: string, byId: string, sentTo: string, role: Exclude<RoomRole, 'owner'>): Promise<Invitation> {
  await wait(500);
  const room = roomById(rid)!;
  const target = userByLogin(sentTo);
  if (target && room.members.some((m) => m.userId === target.id)) throw new ApiError(`${target.username} is already in this room.`);
  if (state.invitations.some((i) => i.roomId === rid && i.status === 'pending' && i.sentTo.toLowerCase() === sentTo.toLowerCase()))
    throw new ApiError('There’s already a pending invitation for them.');
  if (room.members.length >= 10) throw new ApiError('Rooms hold up to 10 members. Remove someone first.');
  const inv: Invitation = {
    id: id('inv'), token: Math.random().toString(16).slice(2, 10), code: `${code4()}-${code4()}`,
    roomId: rid, invitedById: byId, sentTo, role, sentAt: now(), status: 'pending',
  };
  state.invitations.unshift(inv);
  commit();
  return inv;
}

export async function cancelInvitation(invId: string) {
  await wait(250);
  state.invitations = state.invitations.filter((i) => i.id !== invId);
  commit();
}

export async function findInvitation(by: { token?: string; code?: string }): Promise<Invitation> {
  await wait(400);
  const inv = state.invitations.find((i) =>
    by.token ? i.token === by.token : i.code === by.code?.trim().toUpperCase());
  if (!inv) throw new ApiError('We couldn’t find that invitation. Check the code in your email, or ask the owner to send a new one.');
  return inv;
}

export async function answerInvitation(invId: string, uid: string, accept: boolean): Promise<Room | undefined> {
  await wait(450);
  const inv = state.invitations.find((i) => i.id === invId);
  if (!inv || inv.status !== 'pending') throw new ApiError('This invitation was already answered or cancelled.');
  inv.status = accept ? 'accepted' : 'declined';
  const room = roomById(inv.roomId);
  if (accept && room && !room.members.some((m) => m.userId === uid)) {
    room.members.push({ userId: uid, role: inv.role });
    state.activity.unshift({ id: id('a'), userId: uid, roomId: room.id, text: 'joined', at: now() });
  }
  commit();
  return accept ? room : undefined;
}

/* ---------- comments & chat ---------- */

export const commentsFor = (rid: string): LineComment[] =>
  state.comments.filter((c) => c.roomId === rid).sort((a, b) => a.line - b.line || a.createdAt.localeCompare(b.createdAt));

export async function addComment(rid: string, uid: string, line: number, text: string) {
  await wait(300);
  state.comments.push({ id: id('c'), roomId: rid, line, authorId: uid, text, createdAt: now() });
  state.activity.unshift({ id: id('a'), userId: uid, roomId: rid, text: `commented on line ${line} of`, at: now() });
  commit();
}

export const messagesFor = (rid: string): ChatMessage[] =>
  state.messages.filter((m) => m.roomId === rid).sort((a, b) => a.createdAt.localeCompare(b.createdAt));

export function sendMessage(rid: string, uid: string, text: string) {
  state.messages.push({ id: id('m'), roomId: rid, authorId: uid, text, createdAt: now() });
  commit();
}

/* ---------- dashboard ---------- */

export const activityFor = (uid: string) => {
  const mine = new Set(myRooms(uid).map((r) => r.id));
  const invited = new Set(state.invitations.filter((i) => i.status === 'pending').map((i) => i.roomId));
  return state.activity.filter((a) => mine.has(a.roomId) || invited.has(a.roomId)).slice(0, 8);
};

export function statsFor(uid: string) {
  const rooms = myRooms(uid);
  const weekAgo = Date.now() - 7 * 24 * 3600_000;
  return {
    owned: rooms.filter((r) => r.ownerId === uid).length,
    joined: rooms.filter((r) => r.ownerId !== uid).length,
    commentsThisWeek: state.comments.filter((c) => c.authorId === uid && new Date(c.createdAt).getTime() > weekAgo).length,
    commentsOnYourRooms: state.comments.filter((c) => rooms.some((r) => r.ownerId === uid && r.id === c.roomId) && c.authorId !== uid).length,
  };
}
