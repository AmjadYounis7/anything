import { pct } from "./keyframes";

export type Track = {
  id: string;
  text: string;
  start: number;
  erase: number;
  type?: number;
  del?: number;
  linger?: number;
  back?: number;
};

export type TypedChar = { ch: string; cls: string; caretCls: string };

function mergeWindows(windows: [number, number][]) {
  const merged: [number, number][] = [];
  windows
    .filter(([a, b]) => b > a)
    .sort((x, y) => x[0] - y[0])
    .forEach(([a, b]) => {
      const last = merged[merged.length - 1];
      if (last && a <= last[1]) last[1] = Math.max(last[1], b);
      else merged.push([a, b]);
    });
  return merged;
}

function windowsKeyframes(
  name: string,
  windows: [number, number][],
  cycle: number,
) {
  const stops = [
    "0%{opacity:0}",
    ...mergeWindows(windows).flatMap(([a, b]) => [
      `${pct(a, cycle)}{opacity:1}`,
      `${pct(b, cycle)}{opacity:0}`,
    ]),
    "100%{opacity:0}",
  ];
  return `@keyframes ${name}{${stops.join("")}}`;
}

export function buildTrack(track: Track, cycle: number) {
  const type = track.type ?? 0.07;
  const del = track.del ?? 0.028;
  const linger = track.linger ?? 1.1;
  const back = track.back ?? 0.5;
  const n = track.text.length;
  const typedAt = (i: number) => track.start + i * type;
  const erasedAt = (i: number) => track.erase + (n - 1 - i) * del;

  let css = "";
  const chars: TypedChar[] = [...track.text].map((ch, i) => {
    const cls = `tt-${track.id}-${i}`;
    const caretCls = `${cls}c`;
    css += `@keyframes ${cls}{0%{opacity:0}${pct(typedAt(i), cycle)}{opacity:1}${pct(erasedAt(i), cycle)}{opacity:0}100%{opacity:0}}`;
    css += `.${cls}{animation:${cls} ${cycle}s step-end infinite}`;

    const caretWindows: [number, number][] = [
      [typedAt(i), i < n - 1 ? typedAt(i + 1) : typedAt(i) + linger],
      i === n - 1
        ? [track.erase - back, erasedAt(i)]
        : [erasedAt(i + 1), erasedAt(i)],
    ];
    css += windowsKeyframes(caretCls, caretWindows, cycle);
    css += `.${caretCls}{opacity:0;animation:${caretCls} ${cycle}s step-end infinite}`;
    return { ch, cls, caretCls };
  });

  return { css, chars };
}
