import { api, apiAll, ApiError } from './api';
import type { Match, Paginated, Registration, Standings, TeamDetail, TeamRegistration, TeamSummary, Tournament, User } from './types';

export async function getMe() {
  return api<User>('/users/me');
}

export async function getTournament(id: number) {
  return api<Tournament>(`/tournaments/${id}`, { auth: false });
}

export async function getMatches(tournamentId: number) {
  return api<Match[]>(`/tournaments/${tournamentId}/matches`, { auth: false });
}

export async function getStandings(tournamentId: number) {
  return api<Standings>(`/tournaments/${tournamentId}/standings`, { auth: false });
}

export async function countTournaments(query: Record<string, string | number | undefined> = {}) {
  const result = await api<Paginated<Tournament>>('/tournaments', { query: { ...query, limit: 1 }, auth: false });
  return result.meta.total;
}

export async function getMyTeams(userId: number) {
  const teams = await apiAll<TeamSummary>('/teams');
  return teams.filter((team) => team.captainId === userId);
}

export async function getTeam(id: number) {
  return api<TeamDetail>(`/teams/${id}`);
}

export async function getTeamRegistrations(teamId: number) {
  return api<TeamRegistration[]>(`/teams/${teamId}/registrations`);
}

export async function getTournamentRegistrations(tournamentId: number) {
  return apiAll<Registration>(`/tournaments/${tournamentId}/registrations`);
}

export async function getOwnTournaments(userId: number) {
  const tournaments = await apiAll<Tournament>('/tournaments', {}, false);
  return tournaments.filter((tournament) => tournament.organizerId === userId);
}

export async function safe<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof ApiError && error.status >= 500) {
      throw error;
    }
    return fallback;
  }
}

export function parseId(value: string) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
