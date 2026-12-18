export const LINES_BEFORE = [
  "export async function retry<T>(task: () => Promise<T>, attempts = 5) {",
  "  for (let i = 0; i < attempts; i++) {",
  "    try {",
  "      return await task();",
  "    } catch (error) {",
  "      const wait = 200 * 2 ** i;",
];

export const YOUR_LINE_PREFIX = "      const maxDelay = ";

export const LINES_AFTER = [
  "      await sleep(Math.min(wait, maxDelay));",
  "    }",
  "  }",
  "}",
];

export const YOUR_LINE = LINES_BEFORE.length + 1;

export const CHECKS = [
  {
    step: 1,
    text: "Your line takes your color, so everyone can see who wrote it",
  },
  { step: 2, text: "It saves a moment after you stop typing" },
  { step: 3, text: "A teammate answers the comment on your line" },
  { step: 4, text: "And the room chat picks it up" },
];

export type SaveStatus = "idle" | "unsaved" | "saving" | "saved";

export const SAVE_LABEL: Record<SaveStatus, string> = {
  idle: "Saved 2 minutes ago",
  unsaved: "Unsaved changes",
  saving: "Saving…",
  saved: "Saved just now",
};
