import { RoomRole, RoomVisibility } from "./rooms.types";

export const LANGUAGE_OPTIONS = [
  { value: "javascript", label: "JavaScript" },
  { value: "python", label: "Python" },
];

export const VISIBILITY_OPTIONS = [
  { value: RoomVisibility.Private, label: "Private (invite only)" },
  { value: RoomVisibility.Public, label: "Public (anyone can join as Guest)" },
];

export const INVITE_ROLE_OPTIONS = [
  { value: RoomRole.Editor, label: "Editor" },
  { value: RoomRole.Guest, label: "Guest" },
];

export const languageLabel = (value: string) =>
  LANGUAGE_OPTIONS.find((option) => option.value === value)?.label ?? value;
