export type Role = "owner" | "editor" | "guest";

export const ROLES: Role[] = ["owner", "editor", "guest"];

export const ROLE_LABEL: Record<Role, string> = {
  owner: "Owner",
  editor: "Editor",
  guest: "Guest",
};

export const ROLE_SUMMARY: Record<Role, string> = {
  owner:
    "Edits code, chats, invites people, changes roles, and edits or deletes the room.",
  editor: "Edits, runs and saves code, comments on lines and chats.",
  guest:
    "Watches the code live and reads comments and chat, but can’t edit, run code or send messages.",
};
