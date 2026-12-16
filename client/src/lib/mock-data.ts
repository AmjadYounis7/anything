import type { Activity, ChatMessage, Invitation, LineComment, Room, User } from './types';

/**
 * Sample data so every screen works before the Express API exists.
 * Replace the functions in api.ts with real requests; the shapes here
 * are the shapes the screens expect.
 */

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

/** Presence colors: the four brand people colors, then lighter steps of the same hues for rooms of up to 10. */
export const PRESENCE = ['#3c8caa', '#ff8a5c', '#f2c14e', '#9fe3c9', '#7fc3db', '#ffb38f', '#f7d98c', '#c9f0e1'];

export const USERS: User[] = [
  { id: 'u-sam', username: 'sam.rivera', email: 'sam@codecollab.dev', chatId: 'sam-4821', color: PRESENCE[0] },
  { id: 'u-mara', username: 'mara', email: 'mara@codecollab.dev', chatId: 'mara-1170', color: PRESENCE[1] },
  { id: 'u-theo', username: 'theo', email: 'theo@codecollab.dev', chatId: 'theo-0932', color: PRESENCE[2] },
  { id: 'u-ines', username: 'ines', email: 'ines@codecollab.dev', chatId: 'ines-5503', color: PRESENCE[3] },
  { id: 'u-noor', username: 'noor', email: 'noor@codecollab.dev', chatId: 'noor-2288', color: PRESENCE[4] },
  { id: 'u-jonas', username: 'jonas', email: 'jonas@codecollab.dev', chatId: 'jonas-7716', color: PRESENCE[5] },
  { id: 'u-priya', username: 'priya', email: 'priya@codecollab.dev', chatId: 'priya-3049', color: PRESENCE[6] },
  { id: 'u-leo', username: 'leo', email: 'leo@codecollab.dev', chatId: 'leo-6624', color: PRESENCE[7] },
];

const RETRY_TS = `import { sleep } from "./time";

type RetryOptions = {
  attempts: number;
  baseDelay: number;
};

export async function retry<T>(
  task: () => Promise<T>,
  { attempts, baseDelay }: RetryOptions,
): Promise<T> {
  let lastError: unknown;

  for (let i = 0; i < attempts; i++) {
    try {
      return await task();
    } catch (error) {
      lastError = error;
      await sleep(jitter(baseDelay * 2 ** i));
    }
  }

  throw lastError;
}

function jitter(ms: number): number {
  return ms * (0.5 + Math.random() / 2);
}
`;

const INVOICE_PY = `from dataclasses import dataclass
from decimal import Decimal


@dataclass
class Line:
    description: str
    quantity: int
    unit_price: Decimal


def parse_line(raw: str) -> Line:
    description, quantity, price = raw.rsplit(",", 2)
    return Line(description.strip(), int(quantity), Decimal(price))


def total(lines: list[Line]) -> Decimal:
    return sum((l.quantity * l.unit_price for l in lines), Decimal("0"))
`;

const GRAPH_PY = `from collections import deque


def shortest_path(graph: dict[str, list[str]], start: str, goal: str) -> list[str]:
    queue = deque([[start]])
    seen = {start}
    while queue:
        path = queue.popleft()
        if path[-1] == goal:
            return path
        for nxt in graph.get(path[-1], []):
            if nxt not in seen:
                seen.add(nxt)
                queue.append(path + [nxt])
    return []
`;

const LRU_JAVA = `import java.util.LinkedHashMap;
import java.util.Map;

public class LruCache<K, V> extends LinkedHashMap<K, V> {
    private final int capacity;

    public LruCache(int capacity) {
        super(capacity, 0.75f, true);
        this.capacity = capacity;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > capacity;
    }
}
`;

const starter = (name: string) => `// ${name}\n`;

export const ROOMS: Room[] = [
  {
    id: 'retry-with-backoff', name: 'Retry with backoff', language: 'TypeScript', visibility: 'private',
    description: 'A retry helper for the payments client: wait longer after each failure, with jitter.',
    ownerId: 'u-mara', fileName: 'retry.ts', code: RETRY_TS, updatedAt: ago(2), savedAt: ago(6),
    members: [
      { userId: 'u-mara', role: 'owner' }, { userId: 'u-sam', role: 'editor' },
      { userId: 'u-theo', role: 'editor' }, { userId: 'u-ines', role: 'guest' },
    ],
    reviewRequest: { byId: 'u-mara', at: ago(12) },
  },
  {
    id: 'invoice-parser', name: 'Invoice parser', language: 'Python', visibility: 'public',
    description: 'Parse CSV invoice lines into typed records and total them without float errors.',
    ownerId: 'u-sam', fileName: 'invoice.py', code: INVOICE_PY, updatedAt: ago(55), savedAt: ago(55),
    members: [{ userId: 'u-sam', role: 'owner' }, { userId: 'u-ines', role: 'editor' }],
  },
  {
    id: 'graph-practice', name: 'Graph practice', language: 'Python', visibility: 'private',
    description: 'Breadth-first search warm-ups before the algorithms exam.',
    ownerId: 'u-sam', fileName: 'graph.py', code: GRAPH_PY, updatedAt: ago(60 * 26), savedAt: ago(60 * 26),
    members: [{ userId: 'u-sam', role: 'owner' }],
  },
  {
    id: 'lru-cache', name: 'Interview: LRU cache', language: 'Java', visibility: 'private',
    description: 'Mock interview, round two. Sam watches as a guest.',
    ownerId: 'u-theo', fileName: 'LruCache.java', code: LRU_JAVA, updatedAt: ago(60 * 50), savedAt: ago(60 * 50),
    members: [{ userId: 'u-theo', role: 'owner' }, { userId: 'u-sam', role: 'guest' }],
  },
  // Public rooms other people own: what Explore lists.
  ...([
    ['rate-limiter', 'Token bucket rate limiter', 'C++', 'u-priya', 'A header-only token bucket with a refill thread.', 40],
    ['sql-formatter', 'SQL formatter', 'TypeScript', 'u-noor', 'Pretty-prints SELECT statements for the docs site.', 90],
    ['markdown-toc', 'Markdown table of contents', 'JavaScript', 'u-jonas', 'Builds a nested contents list from headings.', 180],
    ['dijkstra-study', 'Dijkstra study group', 'Python', 'u-leo', 'Weekly study session: shortest paths with a heap.', 300],
    ['json-diff', 'JSON diff', 'TypeScript', 'u-mara', 'Shows what changed between two JSON documents.', 420],
    ['bank-kata', 'Bank account kata', 'Java', 'u-theo', 'Classic TDD kata for the Thursday dojo.', 600],
    ['ring-buffer', 'Lock-free ring buffer', 'C++', 'u-priya', 'Single producer, single consumer.', 900],
    ['csv-stream', 'Streaming CSV reader', 'Python', 'u-ines', 'Reads large exports without loading them whole.', 1300],
    ['debounce-hooks', 'React debounce hooks', 'TypeScript', 'u-noor', 'useDebouncedValue and useDebouncedCallback.', 1800],
    ['trie-autocomplete', 'Trie autocomplete', 'JavaScript', 'u-jonas', 'Prefix search for the city picker.', 2600],
    ['matrix-ops', 'Matrix operations', 'C++', 'u-leo', 'Practice for the linear algebra assignment.', 3400],
    ['url-shortener', 'URL shortener model', 'Java', 'u-mara', 'Base62 ids and collision handling.', 4300],
    ['date-utils', 'Date range helpers', 'JavaScript', 'u-theo', 'Overlap, merge and split date ranges.', 5200],
  ] as const).map(([id, name, language, ownerId, description, mins]) => ({
    id, name, language, ownerId, description,
    visibility: 'public' as const, fileName: 'main', code: starter(name),
    updatedAt: ago(mins), savedAt: ago(mins),
    members: [{ userId: ownerId, role: 'owner' as const }],
  })),
];

export const INVITATIONS: Invitation[] = [
  {
    id: 'inv-1', token: 'b6f1c2e9', code: 'K7QM-42RX', roomId: 'rate-limiter', invitedById: 'u-priya',
    sentTo: 'sam@codecollab.dev', role: 'editor', sentAt: ago(35), status: 'pending',
  },
  {
    id: 'inv-2', token: '0d93aa71', code: 'P2LV-08TN', roomId: 'sql-formatter', invitedById: 'u-noor',
    sentTo: 'sam-4821', role: 'guest', sentAt: ago(60 * 5), status: 'pending',
  },
];

export const COMMENTS: LineComment[] = [
  { id: 'c-1', roomId: 'retry-with-backoff', line: 19, authorId: 'u-ines', createdAt: ago(20),
    text: 'Should the delay have an upper limit? With a 200 ms base, the tenth wait runs past a minute.' },
  { id: 'c-2', roomId: 'retry-with-backoff', line: 19, authorId: 'u-mara', createdAt: ago(16),
    text: 'Good catch. I’ll add a maxDelay option.' },
  { id: 'c-3', roomId: 'retry-with-backoff', line: 26, authorId: 'u-theo', createdAt: ago(9),
    text: 'Half to full delay keeps clients spread out without making them wait twice as long.' },
  { id: 'c-4', roomId: 'invoice-parser', line: 13, authorId: 'u-ines', createdAt: ago(70),
    text: 'rsplit with 2 keeps commas inside the description. Nice.' },
];

export const MESSAGES: ChatMessage[] = [
  { id: 'm-1', roomId: 'retry-with-backoff', authorId: 'u-ines', createdAt: ago(31), text: 'Can we add jitter so clients don’t all retry at once?' },
  { id: 'm-2', roomId: 'retry-with-backoff', authorId: 'u-mara', createdAt: ago(29), text: 'On it, wrapping the delay on line 19.' },
  { id: 'm-3', roomId: 'retry-with-backoff', authorId: 'u-theo', createdAt: ago(27), text: 'I’ll write the jitter helper at the bottom.' },
  { id: 'm-4', roomId: 'retry-with-backoff', authorId: 'u-mara', createdAt: ago(12), text: 'Asked Sam for a review. Comments on lines, please.' },
  { id: 'm-5', roomId: 'invoice-parser', authorId: 'u-ines', createdAt: ago(80), text: 'Pushed the Decimal fix.' },
];

export const ACTIVITY: Activity[] = [
  { id: 'a-1', userId: 'u-mara', roomId: 'retry-with-backoff', text: 'asked you to review', at: ago(12) },
  { id: 'a-2', userId: 'u-theo', roomId: 'retry-with-backoff', text: 'commented on line 26 of', at: ago(9) },
  { id: 'a-3', userId: 'u-ines', roomId: 'retry-with-backoff', text: 'commented on line 19 of', at: ago(20) },
  { id: 'a-4', userId: 'u-priya', roomId: 'rate-limiter', text: 'invited you to', at: ago(35) },
  { id: 'a-5', userId: 'u-ines', roomId: 'invoice-parser', text: 'saved', at: ago(55) },
  { id: 'a-6', userId: 'u-noor', roomId: 'sql-formatter', text: 'invited you to', at: ago(300) },
];
