import { INK } from "../landing.config";
import { buildTrack } from "./typing";

export const HEADLINE_CYCLE = 8.4;
export const PREVIEW_CYCLE = 10;
export const FEATURES_CYCLE = 9;
export const CTA_CYCLE = 7.5;

export const HEADLINE_PARTS = [
  {
    who: "Mara",
    color: INK.mara,
    pre: "",
    track: buildTrack(
      { id: "h1", text: "Edit the same file,", start: 0.3, erase: 6.95 },
      HEADLINE_CYCLE,
    ),
  },
  {
    who: "Theo",
    color: INK.theo,
    pre: " ",
    track: buildTrack(
      { id: "h2", text: "comment on", start: 0.95, erase: 6.65 },
      HEADLINE_CYCLE,
    ),
  },
  {
    who: "Ines",
    color: INK.ines,
    pre: " ",
    track: buildTrack(
      { id: "h3", text: "the exact line.", start: 1.35, erase: 6.35 },
      HEADLINE_CYCLE,
    ),
  },
];

export const MARA_TYPED = "jitter(200 * 2 ** i));";
export const THEO_TYPED = "(0.5 + Math.random() / 2);";
export const SAVE_LINE = "const maxDelay = 30_000;";
export const CTA_TEXT = "Open your first room";

export const MARA_TRACK = buildTrack(
  {
    id: "pm",
    text: MARA_TYPED,
    start: 1,
    erase: 8.3,
    type: 0.085,
    linger: 2.5,
  },
  PREVIEW_CYCLE,
);

export const THEO_TRACK = buildTrack(
  {
    id: "pt",
    text: THEO_TYPED,
    start: 2.3,
    erase: 8.7,
    type: 0.075,
    linger: 2,
  },
  PREVIEW_CYCLE,
);

export const SAVE_TRACK = buildTrack(
  { id: "bs", text: SAVE_LINE, start: 0.6, erase: 7.4, type: 0.08, linger: 1 },
  FEATURES_CYCLE,
);

export const CTA_TRACK = buildTrack(
  {
    id: "cta",
    text: CTA_TEXT,
    start: 0.4,
    erase: 5.6,
    type: 0.075,
    linger: 1.4,
  },
  CTA_CYCLE,
);
