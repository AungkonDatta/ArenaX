import type { Role } from './types';

export const TOKEN_COOKIE = 'arenax_token';
export const USER_COOKIE = 'arenax_user';

export const HOME_BY_ROLE: Record<Role, string> = {
  PLAYER: '/player/dashboard',
  ORGANIZER: '/organizer/dashboard',
  ADMIN: '/admin/users',
};

export interface TokenPayload {
  sub: number;
  role: Role;
  exp: number;
}

export function decodeToken(token: string | undefined | null): TokenPayload | null {
  if (!token) {
    return null;
  }
  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded)) as TokenPayload;
    if (!payload.exp || payload.exp * 1000 <= Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}
