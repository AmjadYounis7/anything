const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** "Just now", "12 minutes ago", "Yesterday", "Mar 4" */
export function timeAgo(iso: string, now = Date.now()): string {
  const diff = now - new Date(iso).getTime();
  if (diff < MINUTE) return 'Just now';
  if (diff < HOUR) {
    const m = Math.round(diff / MINUTE);
    return m === 1 ? '1 minute ago' : `${m} minutes ago`;
  }
  if (diff < DAY) {
    const h = Math.round(diff / HOUR);
    return h === 1 ? '1 hour ago' : `${h} hours ago`;
  }
  if (diff < 2 * DAY) return 'Yesterday';
  if (diff < 7 * DAY) return new Date(iso).toLocaleDateString(undefined, { weekday: 'long' });
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/** For use inside a sentence: "just now", "12 minutes ago", "yesterday", "on Monday", "on Mar 4". */
export function timeAgoInline(iso: string, now = Date.now()): string {
  const s = timeAgo(iso, now);
  if (/^(Just now|Yesterday|\d)/.test(s)) return s.charAt(0).toLowerCase() + s.slice(1);
  return `on ${s}`;
}

export function clockTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

export function initials(name: string): string {
  const parts = name.replace(/[._-]+/g, ' ').trim().split(/\s+/);
  return (parts[0]?.[0] ?? '?').toUpperCase() + (parts[1]?.[0] ?? '').toUpperCase();
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
