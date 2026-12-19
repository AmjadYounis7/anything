export enum RoomRole {
  Owner = "owner",
  Editor = "editor",
  Guest = "guest",
}

export enum RoomVisibility {
  Public = "public",
  Private = "private",
}

export type RoomMember = { userId: number; username: string; role: RoomRole };

export type Room = {
  id: number;
  createdBy: number;
  name: string;
  description: string | null;
  mainLanguage: string;
  visibility: RoomVisibility;
  code: string;
  createdAt: string;
  updatedAt: string;
  role: RoomRole;
  members: RoomMember[];
};

export type RoomStats = {
  owned: number;
  joined: number;
  commentsThisWeek: number;
  commentsOnYourRooms: number;
};

export type RoomFormValues = {
  name: string;
  description: string;
  mainLanguage: string;
  visibility: RoomVisibility;
};

export type PublicRoom = Omit<Room, "role" | "members"> & {
  ownerName: string;
  memberCount: number;
  myRole: RoomRole | null;
};

export type PublicRoomsPage = {
  rooms: PublicRoom[];
  page: number;
  totalPages: number;
};

export type Invitation = {
  token: string;
  role: RoomRole;
  roomId: number;
  roomName: string;
  invitedBy: string;
  expiresAt: string;
};

export const canWrite = (role: RoomRole | null) =>
  role === RoomRole.Owner || role === RoomRole.Editor;
