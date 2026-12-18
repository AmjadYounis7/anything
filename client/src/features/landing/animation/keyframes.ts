export const pct = (t: number, cycle: number) =>
  `${Math.max(0, Math.min(100, (t / cycle) * 100)).toFixed(3)}%`;

export function loopKeyframes(
  name: string,
  cycle: number,
  stops: [number, string][],
  timing = "cubic-bezier(.2,.7,.2,1)",
) {
  const body = stops.map(([t, decl]) => `${pct(t, cycle)}{${decl}}`).join("");
  return `@keyframes ${name}{${body}}.${name}{animation:${name} ${cycle}s ${timing} infinite}`;
}

export function appear(
  name: string,
  cycle: number,
  inAt: number,
  outAt: number,
  rise = 8,
) {
  return loopKeyframes(name, cycle, [
    [0, `opacity:0;transform:translateY(${rise}px)`],
    [inAt, `opacity:0;transform:translateY(${rise}px)`],
    [inAt + 0.35, "opacity:1;transform:none"],
    [outAt, "opacity:1;transform:none"],
    [outAt + 0.3, "opacity:0;transform:none"],
    [cycle, "opacity:0;transform:none"],
  ]);
}

export function toggleKeyframes(
  name: string,
  cycle: number,
  stops: [number, number][],
) {
  return loopKeyframes(
    name,
    cycle,
    stops.map(([t, opacity]) => [t, `opacity:${opacity}`]),
    "step-end",
  );
}
