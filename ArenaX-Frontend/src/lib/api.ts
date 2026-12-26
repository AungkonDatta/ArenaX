import { cookies } from 'next/headers';
import { TOKEN_COOKIE } from './session-config';
import type { Paginated } from './types';

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:3000';

export class ApiError extends Error {
  status: number;
  messages: string[];

  constructor(status: number, message: string | string[]) {
    const list = Array.isArray(message) ? message : [message];
    super(list.join('. '));
    this.status = status;
    this.messages = list;
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Query;
  auth?: boolean;
}

function buildUrl(path: string, query?: Query) {
  const url = new URL(path, BACKEND_URL);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

export async function getToken() {
  const store = await cookies();
  return store.get(TOKEN_COOKIE)?.value ?? null;
}

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.auth !== false) {
    const token = await getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new ApiError(503, 'The ArenaX API is not reachable. Make sure the backend is running.');
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload || payload.success === false) {
    throw new ApiError(response.status, payload?.message ?? response.statusText ?? 'Request failed');
  }
  return payload.data as T;
}

export async function apiAll<T>(path: string, query: Query = {}, auth = true): Promise<T[]> {
  const items: T[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const result = await api<Paginated<T>>(path, { query: { ...query, page, limit: 100 }, auth });
    items.push(...result.items);
    totalPages = result.meta.totalPages;
    page += 1;
  } while (page <= totalPages && page <= 20);
  return items;
}

export function errorMessage(error: unknown) {
  if (error instanceof ApiError) {
    return error.message;
  }
  return 'Something went wrong. Please try again.';
}
