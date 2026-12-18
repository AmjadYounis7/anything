const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function timeAgo(iso: string, now = Date.now()): string {
  const diff = now - new Date(iso).getTime();
  if (diff < MINUTE) return "Just now";
  if (diff < HOUR) return plural(Math.round(diff / MINUTE), "minute") + " ago";
  if (diff < DAY) return plural(Math.round(diff / HOUR), "hour") + " ago";
  if (diff < 2 * DAY) return "Yesterday";

  const date = new Date(iso);
  if (diff < 7 * DAY)
    return date.toLocaleDateString(undefined, { weekday: "long" });
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function timeAgoInline(iso: string, now = Date.now()): string {
  const text = timeAgo(iso, now);
  if (/^(Just now|Yesterday|\d)/.test(text))
    return text.charAt(0).toLowerCase() + text.slice(1);
  return `on ${text}`;
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

export function initials(name: string): string {
  const parts = name
    .replace(/[._-]+/g, " ")
    .trim()
    .split(/\s+/);
  const first = parts[0]?.[0] ?? "?";
  const second = parts[1]?.[0] ?? "";
  return (first + second).toUpperCase();
}
