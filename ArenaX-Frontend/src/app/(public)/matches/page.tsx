import type { Metadata } from 'next';
import { CalendarClock, Swords } from 'lucide-react';
import { apiAll } from '@/lib/api';
import { getMatches } from '@/lib/data';
import { formatDateTime, formatLabel, roundName } from '@/lib/format';
import type { Match, MatchStatus, Tournament } from '@/lib/types';
import { TournamentStatusBadge } from '@/components/ui/badge';
import { ChipLink } from '@/components/ui/chip';
import { EmptyState } from '@/components/ui/empty-state';
import { isBye, MatchCard } from '@/components/tournament/match-card';
import { TournamentSelect } from '@/components/tournament/tournament-select';

export const metadata: Metadata = { title: 'Matches' };

const FILTERS: { label: string; value?: MatchStatus }[] = [
  { label: 'All' },
  { label: 'Scheduled', value: 'SCHEDULED' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Pending', value: 'PENDING' },
];

function meta(match: Match) {
  const label = `Match ${match.matchNo}`;
  if (match.status === 'SCHEDULED') {
    return `${label} · ${formatDateTime(match.scheduledAt)}`;
  }
  if (match.status === 'PENDING') {
    return `${label} · not scheduled`;
  }
  return match.scheduledAt ? `${label} · ${formatDateTime(match.scheduledAt)}` : label;
}

export default async function MatchesPage({ searchParams }: { searchParams: Promise<{ tournament?: string; status?: string }> }) {
  const params = await searchParams;
  const all = await apiAll<Tournament>('/tournaments', {}, false);
  const options = all
    .filter((tournament) => tournament.status === 'ONGOING' || tournament.status === 'COMPLETED')
    .sort((a, b) => (a.status === b.status ? 0 : a.status === 'ONGOING' ? -1 : 1));
  const selected = options.find((tournament) => String(tournament.id) === params.tournament) ?? options[0];
  const status = FILTERS.find((item) => item.value === params.status?.toUpperCase())?.value;

  let matches: Match[] = [];
  if (selected) {
    matches = await getMatches(selected.id);
  }
  const totalRounds = Math.max(0, ...matches.map((match) => match.round));
  const visible = matches.filter((match) => !isBye(match) && (!status || match.status === status));
  const rounds = Array.from(new Set(visible.map((match) => match.round))).sort((a, b) => b - a);

  return (
    <div className="relative">
      <div className="glow-violet pointer-events-none absolute inset-x-0 top-0 h-[600px]" />
      <div className="relative mx-auto max-w-page px-4 pt-14 sm:px-6 lg:px-0">
        <h1 className="text-[34px] font-black tracking-tight sm:text-[40px]">Matches</h1>
        <p className="mt-2 text-base text-muted">Pick a tournament to see its fixtures and results, round by round.</p>
        {!selected ? (
          <EmptyState className="mt-10" icon={<Swords className="h-8 w-8" />} title="No matches yet" description="Matches appear once an organizer generates a bracket." />
        ) : (
          <>
            <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center">
              <TournamentSelect options={options.map((item) => ({ id: item.id, title: item.title }))} value={selected.id} basePath="/matches" />
              <div className="flex flex-wrap gap-2.5">
                {FILTERS.map((item) => (
                  <ChipLink key={item.label} href={`/matches?tournament=${selected.id}${item.value ? `&status=${item.value.toLowerCase()}` : ''}`} active={item.value === status}>
                    {item.label}
                  </ChipLink>
                ))}
              </div>
              <div className="flex items-center gap-3 md:ml-auto">
                <TournamentStatusBadge status={selected.status} />
                <span className="text-[13px] font-medium text-muted">{formatLabel(selected.format)}</span>
              </div>
            </div>
            {rounds.length === 0 ? (
              <EmptyState className="mt-10" icon={<CalendarClock className="h-8 w-8" />} title="No matches for this filter" description="Try another status filter." />
            ) : (
              <div className="mt-10 space-y-10">
                {rounds.map((round) => {
                  const list = visible.filter((match) => match.round === round).sort((a, b) => a.matchNo - b.matchNo);
                  const title = selected.format === 'SINGLE_ELIMINATION' ? roundName(round, totalRounds) : `Round ${round}`;
                  return (
                    <section key={round}>
                      <p className="mb-5 flex items-baseline gap-3">
                        <span className="text-base font-bold">{title}</span>
                        <span className="text-[13px] text-muted">
                          {selected.format === 'SINGLE_ELIMINATION' ? `Round ${round} · ` : ''}
                          {list.length} match{list.length === 1 ? '' : 'es'}
                        </span>
                      </p>
                      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {list.map((match) => (
                          <MatchCard key={match.id} match={match} meta={meta(match)} />
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
