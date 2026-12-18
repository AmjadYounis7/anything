import type { Role } from "@/lib/roles";

export const ROLE_ABILITIES: [string, Role[]][] = [
  ["Read code, comments and chat", ["owner", "editor", "guest"]],
  ["Send chat messages", ["owner", "editor"]],
  ["Edit and save code", ["owner", "editor"]],
  ["Comment on lines", ["owner", "editor"]],
  ["Invite members and change roles", ["owner"]],
  ["Edit or delete the room", ["owner"]],
];
