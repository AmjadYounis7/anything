export const INK = {
  you: "#3c8caa",
  mara: "#ff8a5c",
  theo: "#f2c14e",
  ines: "#9fe3c9",
};

export type Teammate = keyof typeof INK;

export const SECTION_TITLE =
  "font-display text-5xl leading-[0.98] font-bold tracking-[-0.04em] sm:text-7xl";
export const CONTAINER = "mx-auto max-w-[1280px] px-4 sm:px-10";

export const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#roles", label: "Roles" },
  { href: "#how", label: "How it works" },
  { href: "#try", label: "Try it" },
];

export const SETUP_STEPS = [
  {
    title: "Sign up or log in",
    text: "You land on your dashboard: your rooms, the reviews waiting for you, and what changed.",
  },
  {
    title: "Create a room or accept an invite",
    text: "Whoever creates a room is its Owner. Invitations arrive by email with a link and a code.",
  },
  {
    title: "Invite your team",
    text: "By email or chat id, with a role for each person: Editor or Guest.",
  },
];

export const OLD_TOOLS = [
  {
    name: "Code pasted into chat",
    detail: "Out of date the moment someone edits it.",
  },
  {
    name: "Screen sharing to pair",
    detail: "One person types, everyone else watches.",
  },
  {
    name: "A separate review tool",
    detail: "Feedback lands away from where the code was written.",
  },
];

export const ROOM_BENEFITS = [
  [
    "The code, live",
    "Everyone edits the same file and sees every change as it happens.",
  ],
  ["Comments on the line", "Feedback sits exactly where it applies."],
  ["A chat beside it", "Talk without leaving the code."],
  [
    "A role for everyone",
    "Owner, Editor or Guest, so nobody wonders what they can do.",
  ],
];
