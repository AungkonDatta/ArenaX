'use server';

import { revalidatePath } from 'next/cache';
import { api } from '../api';
import type { ActionResult, Role } from '../types';
import { fieldErrors, gameSchema, staffSchema } from '../validation';
import { done, fail } from './helpers';

export async function changeRoleAction(userId: number, role: Role): Promise<ActionResult> {
  try {
    await api(`/users/${userId}/role`, { method: 'PATCH', body: { role } });
    revalidatePath('/admin/users');
    return done('Role changed');
  } catch (error) {
    return fail(error);
  }
}

export async function deactivateUserAction(userId: number): Promise<ActionResult> {
  try {
    await api(`/users/${userId}`, { method: 'DELETE' });
    revalidatePath('/admin/users');
    return done('Account deactivated');
  } catch (error) {
    return fail(error);
  }
}

export async function createStaffAction(input: { name: string; email: string; password: string; role: string }): Promise<ActionResult> {
  const parsed = staffSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Please fix the highlighted fields', fieldErrors: fieldErrors(parsed.error) };
  }
  try {
    await api('/users', { method: 'POST', body: parsed.data });
    revalidatePath('/admin/users');
    return done(`${parsed.data.name} can now log in`);
  } catch (error) {
    return fail(error);
  }
}

export async function saveGameAction(gameId: number | null, input: { name: string; genre: string; teamSize: string }): Promise<ActionResult> {
  const parsed = gameSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Please fix the highlighted fields', fieldErrors: fieldErrors(parsed.error) };
  }
  const body = { name: parsed.data.name, genre: parsed.data.genre || undefined, teamSize: parsed.data.teamSize };
  try {
    if (gameId) {
      await api(`/games/${gameId}`, { method: 'PATCH', body });
    } else {
      await api('/games', { method: 'POST', body });
    }
    revalidatePath('/admin/games');
    return done(gameId ? 'Game updated' : 'Game added');
  } catch (error) {
    return fail(error);
  }
}

export async function deleteGameAction(gameId: number): Promise<ActionResult> {
  try {
    await api(`/games/${gameId}`, { method: 'DELETE' });
    revalidatePath('/admin/games');
    return done('Game deleted');
  } catch (error) {
    return fail(error);
  }
}
