'use server';

import { revalidatePath } from 'next/cache';
import { api } from '../api';
import type { ActionResult, TeamDetail } from '../types';
import { fieldErrors, memberSchema, teamSchema } from '../validation';
import { done, fail } from './helpers';

export async function registerTeamAction(tournamentId: number, teamId: number): Promise<ActionResult> {
  try {
    await api(`/tournaments/${tournamentId}/register`, { method: 'POST', body: { teamId } });
    revalidatePath('/player/dashboard');
    revalidatePath(`/tournaments/${tournamentId}`);
    return done('Registration sent. The organizer will review it.');
  } catch (error) {
    return fail(error);
  }
}

export async function withdrawAction(registrationId: number): Promise<ActionResult> {
  try {
    await api(`/registrations/${registrationId}`, { method: 'DELETE' });
    revalidatePath('/player', 'layout');
    return done('Your team has withdrawn from the tournament');
  } catch (error) {
    return fail(error);
  }
}

export async function createTeamAction(input: { name: string; tag: string }): Promise<ActionResult> {
  const parsed = teamSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Please fix the highlighted fields', fieldErrors: fieldErrors(parsed.error) };
  }
  let team: TeamDetail;
  try {
    team = await api<TeamDetail>('/teams', { method: 'POST', body: parsed.data });
  } catch (error) {
    return fail(error);
  }
  return { ok: true, message: 'Team created', redirectTo: `/player/teams/${team.id}` };
}

export async function updateTeamAction(teamId: number, input: { name: string; tag: string }): Promise<ActionResult> {
  const parsed = teamSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Please fix the highlighted fields', fieldErrors: fieldErrors(parsed.error) };
  }
  try {
    await api(`/teams/${teamId}`, { method: 'PATCH', body: parsed.data });
    revalidatePath(`/player/teams/${teamId}`);
    return done('Name and tag saved');
  } catch (error) {
    return fail(error);
  }
}

export async function deleteTeamAction(teamId: number): Promise<ActionResult> {
  try {
    await api(`/teams/${teamId}`, { method: 'DELETE' });
  } catch (error) {
    return fail(error);
  }
  return { ok: true, message: 'Team deleted', redirectTo: '/player/dashboard' };
}

export async function addMemberAction(teamId: number, input: { userId: string; inGameRole: string }): Promise<ActionResult> {
  const parsed = memberSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Please fix the highlighted fields', fieldErrors: fieldErrors(parsed.error) };
  }
  try {
    await api(`/teams/${teamId}/members`, {
      method: 'POST',
      body: { userId: parsed.data.userId, inGameRole: parsed.data.inGameRole || undefined },
    });
    revalidatePath(`/player/teams/${teamId}`);
    return done('Player added to the roster');
  } catch (error) {
    return fail(error);
  }
}

export async function removeMemberAction(teamId: number, userId: number): Promise<ActionResult> {
  try {
    await api(`/teams/${teamId}/members/${userId}`, { method: 'DELETE' });
    revalidatePath(`/player/teams/${teamId}`);
    return done('Player removed from the roster');
  } catch (error) {
    return fail(error);
  }
}
