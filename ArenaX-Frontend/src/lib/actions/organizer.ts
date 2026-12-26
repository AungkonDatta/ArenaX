'use server';

import { revalidatePath } from 'next/cache';
import { api } from '../api';
import type { ActionResult, Tournament } from '../types';
import { fieldErrors, scoreSchema, tournamentSchema } from '../validation';
import { done, fail } from './helpers';

export interface TournamentInput {
  title: string;
  gameId: string;
  format: string;
  maxTeams: string;
  prizePool: string;
  registrationDeadline: string;
  startDate: string;
  description: string;
}

export async function createTournamentAction(input: TournamentInput): Promise<ActionResult> {
  const parsed = tournamentSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Please fix the highlighted fields', fieldErrors: fieldErrors(parsed.error) };
  }
  const data = parsed.data;
  let tournament: Tournament;
  try {
    tournament = await api<Tournament>('/tournaments', {
      method: 'POST',
      body: {
        title: data.title,
        gameId: data.gameId,
        format: data.format,
        maxTeams: data.maxTeams,
        registrationDeadline: data.registrationDeadline,
        startDate: data.startDate || undefined,
        prizePool: data.prizePool === '' ? undefined : data.prizePool,
        description: data.description || undefined,
      },
    });
  } catch (error) {
    return fail(error);
  }
  return { ok: true, message: 'Tournament saved as draft', redirectTo: `/organizer/dashboard?created=${tournament.id}` };
}

export async function setTournamentStatusAction(id: number, status: 'OPEN' | 'DRAFT'): Promise<ActionResult> {
  try {
    await api(`/tournaments/${id}`, { method: 'PATCH', body: { status } });
    revalidatePath('/organizer', 'layout');
    return done(status === 'OPEN' ? 'Registration is open' : 'Moved back to draft');
  } catch (error) {
    return fail(error);
  }
}

export async function deleteTournamentAction(id: number): Promise<ActionResult> {
  try {
    await api(`/tournaments/${id}`, { method: 'DELETE' });
    revalidatePath('/organizer', 'layout');
    return done('Tournament deleted');
  } catch (error) {
    return fail(error);
  }
}

export async function reviewRegistrationAction(id: number, status: 'APPROVED' | 'REJECTED', seed?: number | null): Promise<ActionResult> {
  try {
    const body: Record<string, unknown> = { status };
    if (seed) {
      body.seed = seed;
    }
    await api(`/registrations/${id}`, { method: 'PATCH', body });
    revalidatePath('/organizer', 'layout');
    return done(status === 'APPROVED' ? 'Registration approved' : 'Registration rejected');
  } catch (error) {
    return fail(error);
  }
}

export async function generateBracketAction(tournamentId: number): Promise<ActionResult> {
  try {
    await api(`/tournaments/${tournamentId}/generate-bracket`, { method: 'POST' });
  } catch (error) {
    return fail(error);
  }
  return { ok: true, message: 'Bracket generated', redirectTo: `/organizer/tournaments/${tournamentId}/matches` };
}

export async function scheduleMatchAction(matchId: number, scheduledAt: string): Promise<ActionResult> {
  if (!scheduledAt || Number.isNaN(new Date(scheduledAt).getTime())) {
    return { ok: false, message: 'Choose a date and time', fieldErrors: { scheduledAt: 'Choose a date and time' } };
  }
  try {
    await api(`/matches/${matchId}/schedule`, { method: 'PATCH', body: { scheduledAt } });
    revalidatePath('/organizer', 'layout');
    return done('Match scheduled. Both captains get an email.');
  } catch (error) {
    return fail(error);
  }
}

export async function submitResultAction(matchId: number, input: { scoreA: string; scoreB: string }): Promise<ActionResult> {
  const parsed = scoreSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Please fix the scores', fieldErrors: fieldErrors(parsed.error) };
  }
  try {
    await api(`/matches/${matchId}/result`, { method: 'PATCH', body: parsed.data });
    revalidatePath('/organizer', 'layout');
    return done('Result saved');
  } catch (error) {
    return fail(error);
  }
}
