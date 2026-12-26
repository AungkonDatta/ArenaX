'use server';

import { revalidatePath } from 'next/cache';
import { api } from '../api';
import { clearSession, saveSession, updateSessionUser, getSession } from '../session';
import { HOME_BY_ROLE } from '../session-config';
import type { ActionResult, LoginResult, User } from '../types';
import { fieldErrors, loginSchema, profileSchema, registerSchema } from '../validation';
import { done, fail } from './helpers';

function safeNext(next: string | undefined, fallback: string) {
  if (next && next.startsWith('/') && !next.startsWith('//')) {
    return next;
  }
  return fallback;
}

export async function loginAction(input: { email: string; password: string; next?: string }): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Please fix the highlighted fields', fieldErrors: fieldErrors(parsed.error) };
  }
  let result: LoginResult;
  try {
    result = await api<LoginResult>('/auth/login', { method: 'POST', body: parsed.data, auth: false });
  } catch (error) {
    return fail(error);
  }
  await saveSession(result);
  return { ok: true, message: 'Logged in', redirectTo: safeNext(input.next, HOME_BY_ROLE[result.user.role]) };
}

export async function registerAction(input: {
  name: string;
  email: string;
  password: string;
  studentId: string;
  inGameName: string;
}): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Please fix the highlighted fields', fieldErrors: fieldErrors(parsed.error) };
  }
  const body = {
    name: parsed.data.name,
    email: parsed.data.email,
    password: parsed.data.password,
    studentId: parsed.data.studentId || undefined,
    inGameName: parsed.data.inGameName || undefined,
  };
  try {
    await api('/auth/register', { method: 'POST', body, auth: false });
    const result = await api<LoginResult>('/auth/login', { method: 'POST', body: { email: body.email, password: body.password }, auth: false });
    await saveSession(result);
  } catch (error) {
    return fail(error);
  }
  return { ok: true, message: 'Account created', redirectTo: HOME_BY_ROLE.PLAYER };
}

export async function logoutAction(): Promise<ActionResult> {
  await clearSession();
  return { ok: true, message: 'Logged out', redirectTo: '/login' };
}

export async function updateProfileAction(input: { name: string; studentId: string; inGameName: string }): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Please fix the highlighted fields', fieldErrors: fieldErrors(parsed.error) };
  }
  try {
    const body: Record<string, string> = { name: parsed.data.name };
    if (parsed.data.studentId) {
      body.studentId = parsed.data.studentId;
    }
    body.inGameName = parsed.data.inGameName;
    const user = await api<User>('/users/me', { method: 'PATCH', body });
    const session = await getSession();
    if (session) {
      await updateSessionUser({ ...session, name: user.name });
    }
    revalidatePath('/', 'layout');
    return done('Profile saved');
  } catch (error) {
    return fail(error);
  }
}
