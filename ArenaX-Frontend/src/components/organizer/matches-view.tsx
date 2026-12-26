import { notFound } from 'next/navigation';
import { ChevronRight, Clock, Shield, Swords } from 'lucide-react';
import { ApiError } from '@/lib/api';
import { getMatches, getOwnTournaments, getTournament } from '@/lib/data';
import { formatDateTime, formatLabel, roundName } from '@/lib/format';
import { getSession } from '@/lib/session';
import type { Match, Tournament } from '@/lib/types';
import { Alert } from '@/components/ui/alert';
import { TeamLogo } from '@/components/ui/avatar';
import { Badge, MatchStatusBadge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { isBye } from '@/components/tournament/match-card';
import { TournamentSelect } from '@/components/tournament/tournament-select';
import { MatchActions } from '@/components/organizer/match-actions';

function MatchRow({ match, code, label, tournament }: { match: Match; code: string; label: string; tournament: Tournament }) {
  const done = match.status === 'COMPLETED' && match.scoreA !== null;
  const bye = isBye(match);
  return (
    <div className={`grid items-center gap-4 rounded-2xl border bg-surface p-5 lg:grid-cols-[44px_minmax(0,1fr)_100px_150px_minmax(0,auto)] ${match.status === 'SCHEDULED' ? 'border-cyan/50' : 'border-line'}`}>
      <span className="text-sm font-extrabold text-muted">{code}</span>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <span className="flex min-w-0 items-center gap-3">
          <TeamLogo tag={match.teamA?.tag ?? 'TBD'} size={36} />
          <span className={`truncate text-[15px] font-bold ${match.teamA ? '' : 'text-muted'}`}>{match.teamA?.name ?? 'TBD'}</span>
        </span>
        <span className={done ? 'text-lg font-black' : 'text-[13px] font-bold text-muted'}>{done ? `${match.scoreA} - ${match.scoreB}` : 'vs'}</span>
        <span className="flex min-w-0 items-center justify-end gap-3">
          <span className={`truncate text-right text-[15px] font-bold ${match.teamB ? '' : 'text-muted'}`}>{match.teamB?.name ?? (bye ? 'Bye' : 'TBD')}</span>
          <TeamLogo tag={match.teamB?.tag ?? 'TBD'} size={36} />
        </span>
      </div>
      <span>{bye ? <Badge tone="muted">Bye</Badge> : <MatchStatusBadge status={match.status} />}</span>
      <span className="flex items-center gap-2 text-[13px] text-text2">
        <Clock className="h-4 w-4 text-muted" />
        {formatDateTime(match.scheduledAt)}
      </span>
      {bye ? <span className="text-[13px] text-muted">Advanced automatically</span> : <MatchActions match={match} label={label} tournamentTitle={tournament.title} singleElimination={tournament.format === 'SINGLE_ELIMINATION'} />}
    </div>
  );
}

export async function MatchesView({ tournamentId }: { tournamentId: number }) {
  const session = (await getSession())!;
  let tournament: Tournament;
  try {
    tournament = await getTournament(tournamentId);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }
  if (tournament.organizerId !== session.id) {
    return <Alert>You can only manage your own tournaments.</Alert>;
  }
  const [matches, own] = await Promise.all([getMatches(tournament.id), getOwnTournaments(session.id)]);
  const options = own.filter((item) => item.status === 'ONGOING' || item.status === 'COMPLETED');
  const totalRounds = Math.max(0, ...matches.map((match) => match.round));
  const rounds = Array.from({ length: totalRounds }, (_, index) => index + 1);
  const se = tournament.format === 'SINGLE_ELIMINATION';

  return (
    <>
      <PageHeader
        title="Matches"
        subtitle={`${tournament.title} · ${formatLabel(tournament.format)}`}
        actions={options.length > 0 ? <TournamentSelect options={options.map((item) => ({ id: item.id, title: item.title }))} value={tournament.id} basePath="/organizer/matches" param="tournament" /> : undefined}
      />
      {matches.length === 0 ? (
        <EmptyState
          icon={<Swords className="h-8 w-8" />}
          title="No matches yet"
          description="Generate the bracket from the registrations page. Matches are created automatically."
          action={tournament.status === 'OPEN' ? <ButtonLink href={`/organizer/tournaments/${tournament.id}/registrations`}>Go to registrations</ButtonLink> : undefined}
        />
      ) : (
        <div className="space-y-8">
          {rounds.map((round) => {
            const list = matches.filter((match) => match.round === round).sort((a, b) => a.matchNo - b.matchNo);
            const title = se ? roundName(round, totalRounds) : `Round ${round}`;
            const finished = list.every((match) => match.status === 'COMPLETED');
            const short = se ? (title === 'Final' ? 'F' : title === 'Semi-finals' ? 'SF' : title === 'Quarter-finals' ? 'QF' : `R${round}-`) : `R${round}-`;
            const rows = list.map((match) => (
              <MatchRow key={match.id} match={match} code={short === 'F' ? 'F' : `${short}${match.matchNo}`} label={short === 'F' ? 'Final' : `${title} ${match.matchNo}`} tournament={tournament} />
            ));
            if (finished && round < totalRounds) {
              return (
                <details key={round} className="group rounded-2xl border border-line bg-surface">
                  <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-4">
                    <ChevronRight className="h-5 w-5 text-muted transition group-open:rotate-90" />
                    <span className="text-sm font-bold">{title}</span>
                    <span className="text-[13px] text-muted">
                      {list.length} match{list.length === 1 ? '' : 'es'}
                    </span>
                    <Badge tone="muted" className="ml-auto">
                      All completed
                    </Badge>
                  </summary>
                  <div className="space-y-3 border-t border-line p-4">{rows}</div>
                </details>
              );
            }
            return (
              <section key={round}>
                <p className="mb-3 text-[13px] font-bold uppercase tracking-[0.1em] text-muted">{title}</p>
                <div className="space-y-3">{rows}</div>
              </section>
            );
          })}
          <p className="flex items-center gap-2 text-[13px] text-muted">
            <Shield className="h-4 w-4" />
            {se ? 'Winners move to the next round automatically. ' : 'Standings update after each result. '}A result can be entered once both teams are known, and it cannot be changed later.
          </p>
        </div>
      )}
    </>
  );
}
