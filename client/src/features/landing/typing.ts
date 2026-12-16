/**
 * Looping "someone is typing" animations, in plain CSS.
 *
 * Each character gets its own class whose keyframes show it at the moment it's typed
 * and hide it when it's erased. A caret (with the person's name tag) rides on whichever
 * character is the current "head". There's no JavaScript timer, so the loop keeps
 * running anywhere the markup and CSS go, including the static design canvas.
 */

export interface Track {
  id: string;
  text: string;
  /** Seconds into the cycle when typing starts. */
  start: number;
  /** Seconds into the cycle when erasing starts (last character first). */
  erase: number;
  /** Seconds per typed / erased character. */
  type?: number;
  del?: number;
  /** How long the caret stays after typing, and how early it comes back before erasing. */
  linger?: number;
  back?: number;
}

export interface TypedChar {
  ch: string;
  cls: string;
  caretCls: string;
}

const pct = (t: number, cycle: number) => `${Math.max(0, Math.min(100, (t / cycle) * 100)).toFixed(3)}%`;

function windowsKeyframes(name: string, windows: [number, number][], cycle: number) {
  const merged: [number, number][] = [];
  windows
    .filter(([a, b]) => b > a)
    .sort((x, y) => x[0] - y[0])
    .forEach(([a, b]) => {
      const last = merged[merged.length - 1];
      if (last && a <= last[1]) last[1] = Math.max(last[1], b);
      else merged.push([a, b]);
    });
  const stops = ['0%{opacity:0}', ...merged.flatMap(([a, b]) => [`${pct(a, cycle)}{opacity:1}`, `${pct(b, cycle)}{opacity:0}`]), '100%{opacity:0}'];
  return `@keyframes ${name}{${stops.join('')}}`;
}

export function buildTrack(t: Track, cycle: number): { css: string; chars: TypedChar[] } {
  const type = t.type ?? 0.07;
  const del = t.del ?? 0.028;
  const linger = t.linger ?? 1.1;
  const back = t.back ?? 0.5;
  const n = t.text.length;
  const tin = (i: number) => t.start + i * type;
  const tout = (i: number) => t.erase + (n - 1 - i) * del;
  let css = '';
  const chars: TypedChar[] = [...t.text].map((ch, i) => {
    const cls = `tt-${t.id}-${i}`;
    const caretCls = `${cls}c`;
    css += `@keyframes ${cls}{0%{opacity:0}${pct(tin(i), cycle)}{opacity:1}${pct(tout(i), cycle)}{opacity:0}100%{opacity:0}}`;
    css += `.${cls}{animation:${cls} ${cycle}s step-end infinite}`;
    const windows: [number, number][] = [];
    windows.push([tin(i), i < n - 1 ? tin(i + 1) : tin(i) + linger]);
    windows.push(i === n - 1 ? [t.erase - back, tout(i)] : [tout(i + 1), tout(i)]);
    css += windowsKeyframes(caretCls, windows, cycle);
    css += `.${caretCls}{opacity:0;animation:${caretCls} ${cycle}s step-end infinite}`;
    return { ch, cls, caretCls };
  });
  return { css, chars };
}

/**
 * Smooth keyframes from explicit stops: [seconds, declarations].
 * Used for things that fade or slide in on a loop (chat messages, a comment, a save status).
 */
export function loopKeyframes(name: string, cycle: number, stops: [number, string][], timing = 'cubic-bezier(.2,.7,.2,1)') {
  const body = stops.map(([t, decl]) => `${pct(t, cycle)}{${decl}}`).join('');
  return `@keyframes ${name}{${body}}.${name}{animation:${name} ${cycle}s ${timing} infinite}`;
}

/** Appear at `inAt`, stay until `outAt`, within a loop of `cycle` seconds. */
export function appear(name: string, cycle: number, inAt: number, outAt: number, rise = 8) {
  return loopKeyframes(name, cycle, [
    [0, `opacity:0;transform:translateY(${rise}px)`],
    [inAt, `opacity:0;transform:translateY(${rise}px)`],
    [inAt + 0.35, 'opacity:1;transform:none'],
    [outAt, 'opacity:1;transform:none'],
    [outAt + 0.3, 'opacity:0;transform:none'],
    [cycle, 'opacity:0;transform:none'],
  ]);
}

/* Simple syntax colors for typed code, matching the editor theme. */
const KEY = /^(import|from|export|async|function|let|const|for|try|return|await|catch|throw|new|type)$/;
export function codeColors(src: string): string[] {
  const colors: string[] = [];
  const re = /(\/\/.*$)|("[^"]*"?)|(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|(\s+)|([^\sA-Za-z_"\d]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    let c = '#93a9b3';
    if (m[1]) c = '#7a919b';
    else if (m[2]) c = '#ffb38f';
    else if (m[3]) c = '#f2c14e';
    else if (m[4]) c = KEY.test(m[0]) ? '#7fc3db' : /^[A-Z]/.test(m[0]) ? '#9fe3c9' : '#c5d3d9';
    else if (m[5]) c = '#c5d3d9';
    for (let i = 0; i < m[0].length; i++) colors.push(c);
  }
  return colors;
}
