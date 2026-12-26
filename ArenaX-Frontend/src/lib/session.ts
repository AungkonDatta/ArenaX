import { cookies } from 'next/headers';
import { decodeToken, TOKEN_COOKIE, USER_COOKIE } from './session-config';
import type { LoginResult, SessionUser } from './types';

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const payload = decodeToken(store.get(TOKEN_COOKIE)?.value);
  if (!payload) {
    return null;
  }
  const raw = store.get(USER_COOKIE)?.value;
  if (raw) {
    try {
      const user = JSON.parse(raw) as SessionUser;
      if (user.id === Number(payload.sub)) {
        return { ...user, role: payload.role };
      }
    } catch {
      return null;
    }
  }
  return { id: Number(payload.sub), name: 'ArenaX user', email: '', role: payload.role };
}

export async function saveSession(result: LoginResult) {
  const store = await cookies();
  const options = {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: result.expiresIn,
  };
  store.set(TOKEN_COOKIE, result.accessToken, options);
  store.set(USER_COOKIE, JSON.stringify(result.user), options);
}

export async function updateSessionUser(user: SessionUser) {
  const store = await cookies();
  const token = store.get(TOKEN_COOKIE)?.value;
  const payload = decodeToken(token);
  if (!payload) {
    return;
  }
  store.set(USER_COOKIE, JSON.stringify(user), {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: 'lax',
    path: '/',
    maxAge: Math.max(0, Math.floor(payload.exp - Date.now() / 1000)),
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(TOKEN_COOKIE);
  store.delete(USER_COOKIE);
}
