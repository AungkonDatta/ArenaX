import type { Tournament } from '@/lib/types';

export function resultsTab(tournament: Pick<Tournament, 'format'>) {
  return tournament.format === 'SINGLE_ELIMINATION' ? 'bracket' : 'standings';
}

export function tournamentCta(tournament: Pick<Tournament, 'id' | 'status' | 'format'>) {
  if (tournament.status === 'OPEN') {
    return { label: 'Register team', href: `/tournaments/${tournament.id}`, primary: true };
  }
  if (tournament.status === 'DRAFT') {
    return { label: 'View draft', href: `/tournaments/${tournament.id}`, primary: false };
  }
  const tab = resultsTab(tournament);
  if (tournament.status === 'COMPLETED') {
    return { label: 'View results', href: `/tournaments/${tournament.id}?tab=${tab}`, primary: false };
  }
  return { label: tab === 'bracket' ? 'View bracket' : 'View standings', href: `/tournaments/${tournament.id}?tab=${tab}`, primary: false };
}
