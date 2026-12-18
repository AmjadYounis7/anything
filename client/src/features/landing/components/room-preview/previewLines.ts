import type { Teammate } from "../../landing.config";

export type PreviewLine = {
  author: Teammate | null;
  src: string;
  typing: "mara" | "theo" | null;
};

export const PREVIEW_LINES: PreviewLine[] = [
  {
    author: "you",
    src: "export async function retry<T>(task: () => Promise<T>, attempts = 5) {",
    typing: null,
  },
  {
    author: "you",
    src: "  for (let i = 0; i < attempts; i++) {",
    typing: null,
  },
  { author: "you", src: "    try {", typing: null },
  { author: "you", src: "      return await task();", typing: null },
  { author: "mara", src: "    } catch (error) {", typing: null },
  { author: "mara", src: "      await sleep(", typing: "mara" },
  { author: "mara", src: "    }", typing: null },
  { author: "you", src: "  }", typing: null },
  { author: null, src: "", typing: null },
  {
    author: "theo",
    src: "function jitter(ms: number): number {",
    typing: null,
  },
  { author: "theo", src: "  return ms * ", typing: "theo" },
  { author: "theo", src: "}", typing: null },
];

export const COMMENT_LINE_INDEX = 5;
