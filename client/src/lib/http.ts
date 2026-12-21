export const API_URL = import.meta.env.VITE_API_URL;

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export type RequestOptions = { method?: Method; body?: unknown };

// Auth calls that must not trigger another refresh when they fail.
const NO_RETRY = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/refresh",
  "/api/auth/forgot-password",
  "/api/auth/reset-password",
];

let refreshing: Promise<boolean> | null = null;

// The access cookie lasts 15 minutes. Many requests can fail at once,
// so they all share one refresh call.
export function refreshSession(): Promise<boolean> {
  refreshing ??= fetch(`${API_URL}/api/auth/refresh`, {
    method: "POST",
    credentials: "include",
  })
    .then((response) => response.ok)
    .catch(() => false)
    .finally(() => (refreshing = null));
  return refreshing;
}

async function send(path: string, options: RequestOptions) {
  const hasBody = options.body !== undefined;
  try {
    return await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      headers: hasBody ? { "Content-Type": "application/json" } : {},
      credentials: "include",
      body: hasBody ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new HttpError(0, "Can't reach the server. Please try again.");
  }
}

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  let response = await send(path, options);
  if (response.status === 401 && !NO_RETRY.includes(path)) {
    if (await refreshSession()) response = await send(path, options);
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new HttpError(
      response.status,
      data.message ?? "Something went wrong. Please try again.",
    );
  }

  return data as T;
}
