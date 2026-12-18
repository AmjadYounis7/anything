import { appear, loopKeyframes, toggleKeyframes } from "./keyframes";
import {
  CTA_TRACK,
  FEATURES_CYCLE,
  HEADLINE_PARTS,
  MARA_TRACK,
  PREVIEW_CYCLE,
  SAVE_TRACK,
  THEO_TRACK,
} from "./tracks";

function saveStatus(name: string, on: [number, number][]) {
  const startsOn = on.some(([a]) => a === 0) ? 1 : 0;
  const stops: [number, number][] = [
    [0, startsOn],
    ...on.flatMap(([a, b]): [number, number][] => [
      [a, 1],
      [b, 0],
    ]),
    [PREVIEW_CYCLE, startsOn],
  ];
  return toggleKeyframes(name, PREVIEW_CYCLE, stops);
}

function cursorPath(name: string, points: [number, number, number][]) {
  return loopKeyframes(
    name,
    FEATURES_CYCLE,
    points.map(([t, x, y]) => [t, `transform:translate(${x}px,${y}px)`]),
    "cubic-bezier(.45,0,.2,1)",
  );
}

const C = FEATURES_CYCLE;

export const LANDING_CSS = [
  ...HEADLINE_PARTS.map((part) => part.track.css),
  MARA_TRACK.css,
  THEO_TRACK.css,
  SAVE_TRACK.css,
  CTA_TRACK.css,
  appear("pv-c", PREVIEW_CYCLE, 4.3, 9.1, 6),
  appear("pv-m1", PREVIEW_CYCLE, 0.8, 9.3),
  appear("pv-m2", PREVIEW_CYCLE, 3.2, 9.3),
  appear("pv-m3", PREVIEW_CYCLE, 5.3, 9.3),
  saveStatus("pv-s0", [[0, 1]]),
  saveStatus("pv-s1", [[1, 4.4]]),
  saveStatus("pv-s2", [[4.4, 9.9]]),
  appear("bt-c1", C, 1.2, 8.2),
  appear("bt-m1", C, 0.6, 8.4, 6),
  appear("bt-m2", C, 2.4, 8.4, 6),
  appear("bt-m3", C, 4.4, 8.4, 6),
  toggleKeyframes("bs-0", C, [
    [0, 1],
    [0.7, 0],
    [8.6, 1],
    [C, 1],
  ]),
  toggleKeyframes("bs-1", C, [
    [0, 0],
    [0.7, 1],
    [3.4, 0],
    [C, 0],
  ]),
  toggleKeyframes("bs-2", C, [
    [0, 0],
    [3.4, 1],
    [4.1, 0],
    [C, 0],
  ]),
  toggleKeyframes("bs-3", C, [
    [0, 0],
    [4.1, 1],
    [8.6, 0],
    [C, 0],
  ]),
  cursorPath("bc-mara", [
    [0, 216, 132],
    [2.2, 216, 132],
    [3.2, 248, 132],
    [5.6, 248, 132],
    [6.6, 216, 132],
    [C, 216, 132],
  ]),
  cursorPath("bc-theo", [
    [0, 232, 76],
    [1.5, 232, 76],
    [2.6, 60, 188],
    [6.2, 60, 188],
    [7.2, 232, 76],
    [C, 232, 76],
  ]),
  cursorPath("bc-ines", [
    [0, 122, 20],
    [3.8, 122, 20],
    [4.8, 268, 20],
    [7.8, 268, 20],
    [8.6, 122, 20],
    [C, 122, 20],
  ]),
  ".pv-s1,.pv-s2,.bs-1,.bs-2,.bs-3{opacity:0}",
  ".bc-mara{transform:translate(216px,132px)}.bc-theo{transform:translate(232px,76px)}.bc-ines{transform:translate(122px,20px)}",
].join("\n");
