export enum RoomRole {
  Owner = "owner",
  Editor = "editor",
  Guest = "guest",
}

// Roles that can change and run code, chat and comment.
export const WRITER_ROLES = [RoomRole.Owner, RoomRole.Editor];
