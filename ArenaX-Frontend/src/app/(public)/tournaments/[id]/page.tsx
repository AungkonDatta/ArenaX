import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CalendarDays, Clock, Crown, Flag, Shield, Swords, Trophy, Users } from 'lucide-react';
import { ApiError } from '@/lib/api';
import { getMatches, getMyTeams, getStandings, getTournament, parseId, safe } from '@/lib/data';
import { formatFullDateTime, formatLabel, formatPrize, teamSizeLabel } from '@/lib/format';
import { getSession } from '@/lib/session';
import type { Match, Standings, TeamSummary, Tournament } from '@/lib/types';
import { TeamLogo } from '@/components/ui/avatar';
import { Alert } from '@/components/ui/alert';
import { ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Bracket } from '@/components/tournament/bracket';
import { Countdown } from '@/components/tournament/countdown';
import { RegisterTeamButton } from '@/components/tournament/register-team-button';
import { StandingsTable } from '@/components/tournament/standings-table';
import { TournamentHeader, type DetailTab } from '@/components/tournament/tournament-header';
import { resultsTab } from '@/components/tournament/tournament-link';

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}

async function load(idText: string) {
  const id = parseId(idText);
  if (!id) {
    notFound();
  }
  try {
    return await getTournament(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const tournament = await safe(getTournament(parseId(id) ?? 0), null as Tournament | null);
  return { title: tournament?.title ?? 'Tournament' };
}

const RULES = [
  'Only the team captain can register or withdraw the team.',
  'The roster must have exactly the number of players the game needs.',
  'A player can play for only one team in a tournament.',
  'Draws are not allowed in single elimination. A drawn match is replayed.',
  'Results are entered by the organizer and update the bracket and table instantly.',
];

export default async function TournamentPage({ params, searchParams }: PageProps) {
  const [{ id }, { tab: tabParam }] = await Promise.all([params, searchParams]);
  const tournament = await load(id);
  const allowed = resultsTab(tournament);
  const tab: DetailTab = tabParam === allowed ? allowed : 'overview';
  const started = tournament.status === 'ONGOING' || tournament.status === 'COMPLETED';
  const [standings, matches] = await Promise.all([
    started ? safe(getStandings(tournament.id), null as Standings | null) : Promise.resolve(null),
    started ? safe(getMatches(tournament.id), [] as Match[]) : Promise.resolve([] as Match[]),
  ]);

  return (
    <div>
      <TournamentHeader tournament={tournament} tab={tab} teamCount={standings?.table.length} />
      <div className="mx-auto max-w-page px-4 pt-10 sm:px-6 lg:px-0">
        {tab === 'overview' && <Overview tournament={tournament} standings={standings} matches={matches} />}
        {tab === 'bracket' &&
          (matches.length > 0 ? (
            <Bracket matches={matches} />
          ) : (
            <EmptyState icon={<Swords className="h-8 w-8" />} title="Bracket not generated yet" description="The organizer generates the bracket after reviewing registrations." />
          ))}
        {tab === 'standings' && <StandingsTab tournament={tournament} standings={standings} matches={matches} />}
      </div>
    </div>
  );
}

function InfoTile({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone: string }) {
  return (
    <Card className="flex items-center gap-4 p-4">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>{icon}</span>
      <span className="min-w-0">
        <span className="block text-xs font-medium text-muted">{label}</span>
        <span className="block truncate text-base font-bold">{value}</span>
      </span>
    </Card>
  );
}

function champion(tournament: Tournament, standings: Standings | null, matches: Match[]) {
  if (tournament.status !== 'COMPLETED') {
    return null;
  }
  if (tournament.format === 'SINGLE_ELIMINATION') {
    const lastRound = Math.max(0, ...matches.map((match) => match.round));
    return matches.find((match) => match.round === lastRound)?.winner?.name ?? null;
  }
  return standings?.table[0]?.team.name ?? null;
}

async function Overview({ tournament, standings, matches }: { tournament: Tournament; standings: Standings | null; matches: Match[] }) {
  const session = await getSession();
  let teams: TeamSummary[] = [];
  if (session?.role === 'PLAYER' && tournament.status === 'OPEN') {
    teams = await safe(getMyTeams(session.id), []);
  }
  const winner = champion(tournament, standings, matches);
  const tab = resultsTab(tournament);

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_400px] [&>*]:min-w-0">
      <div>
        <h2 className="text-xl font-extrabold">About this tournament</h2>
        <p className="mt-3 max-w-3xl whitespace-pre-line text-[15px] leading-6 text-text2">{tournament.description || 'The organizer has not added a description yet.'}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <InfoTile icon={<Swords className="h-5 w-5" />} label="Format" value={formatLabel(tournament.format)} tone="bg-primary/15 text-primary2" />
          <InfoTile icon={<Users className="h-5 w-5" />} label="Team size" value={teamSizeLabel(tournament.game.teamSize)} tone="bg-cyan/15 text-cyan" />
          <InfoTile icon={<Flag className="h-5 w-5" />} label="Max teams" value={`${tournament.maxTeams} teams`} tone="bg-pink/15 text-pink" />
          <InfoTile icon={<Clock className="h-5 w-5" />} label="Registration deadline" value={formatFullDateTime(tournament.registrationDeadline)} tone="bg-amber/15 text-amber" />
          <InfoTile icon={<CalendarDays className="h-5 w-5" />} label="Start date" value={formatFullDateTime(tournament.startDate)} tone="bg-green/15 text-green" />
          <InfoTile icon={<Trophy className="h-5 w-5" />} label="Prize pool" value={formatPrize(tournament.prizePool)} tone="bg-amber/15 text-amber" />
        </div>
        <h2 className="mt-10 text-xl font-extrabold">Platform rules</h2>
        <ol className="mt-4 space-y-3">
          {RULES.map((rule, index) => (
            <li key={rule} className="flex items-start gap-3 text-[15px] text-text2">
              <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-lg bg-primary/15 text-[13px] font-bold text-primary2">{index + 1}</span>
              <span className="pt-0.5">{rule}</span>
            </li>
          ))}
        </ol>
      </div>

      <aside>
        <Card className="relative overflow-hidden p-7">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_0%,rgba(124,92,255,0.18),transparent_70%)]" />
          <div className="relative space-y-6">
            {tournament.status === 'OPEN' && (
              <>
                <div>
                  <h3 className="text-xl font-extrabold">Registration is open</h3>
                  <div className="mt-1">
                    <Countdown deadline={tournament.registrationDeadline} />
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-line bg-bg2 p-4">
                  <Users className="h-5 w-5 text-primary2" />
                  <span>
                    <span className="block text-sm font-bold">Up to {tournament.maxTeams} teams</span>
                    <span className="block text-xs text-muted">Pending and approved teams take a slot</span>
                  </span>
                </div>
                {!session && (
                  <ButtonLink href={`/login?next=/tournaments/${tournament.id}`} size="lg" className="w-full" icon={<Flag className="h-5 w-5" />}>
                    Log in to register
                  </ButtonLink>
                )}
                {session?.role === 'PLAYER' && (
                  <RegisterTeamButton
                    tournamentId={tournament.id}
                    tournamentTitle={tournament.title}
                    gameName={tournament.game.name}
                    teamSize={tournament.game.teamSize}
                    deadline={tournament.registrationDeadline}
                    isOpen
                    teams={teams}
                  />
                )}
                {session && session.role !== 'PLAYER' && <Alert kind="info">Only players can register teams. You are logged in as {session.role.toLowerCase()}.</Alert>}
                <div className="flex items-start gap-3 rounded-xl border border-line bg-bg2 p-4 text-[13px] text-text2">
                  <Shield className="mt-0.5 h-5 w-5 shrink-0 text-cyan" />
                  Only team captains can register. Your roster must have exactly {teamSizeLabel(tournament.game.teamSize)}.
                </div>
              </>
            )}
            {tournament.status === 'DRAFT' && (
              <div>
                <h3 className="text-xl font-extrabold">Not open yet</h3>
                <p className="mt-2 text-sm text-muted">The organizer is still preparing this tournament. Registration opens soon.</p>
              </div>
            )}
            {tournament.status === 'ONGOING' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-xl font-extrabold">Tournament is live</h3>
                  <p className="mt-2 text-sm text-muted">{standings?.table.length ?? 0} approved teams are playing. Results update instantly.</p>
                </div>
                <ButtonLink href={`/tournaments/${tournament.id}?tab=${tab}`} size="lg" className="w-full">
                  {tab === 'bracket' ? 'View bracket' : 'View standings'}
                </ButtonLink>
              </div>
            )}
            {tournament.status === 'COMPLETED' && (
              <div className="space-y-5">
                <div className="rounded-2xl bg-gradient-to-br from-[#3B2A99] to-[#0E5E73] p-5">
                  <Crown className="h-7 w-7 text-amber" />
                  <p className="mt-4 text-[13px] font-semibold text-text2">Champion</p>
                  <p className="text-xl font-extrabold text-white">{winner ?? 'Not decided'}</p>
                </div>
                <ButtonLink href={`/tournaments/${tournament.id}?tab=${tab}`} variant="secondary" size="lg" className="w-full">
                  View results
                </ButtonLink>
              </div>
            )}
          </div>
        </Card>
      </aside>
    </div>
  );
}

function StandingsTab({ tournament, standings, matches }: { tournament: Tournament; standings: Standings | null; matches: Match[] }) {
  if (!standings || standings.table.length === 0) {
    return <EmptyState icon={<Trophy className="h-8 w-8" />} title="No standings yet" description="Standings appear after the organizer generates the fixtures." />;
  }
  const played = matches.filter((match) => match.status === 'COMPLETED' && match.scoreA !== null);
  const lastRound = Math.max(0, ...played.map((match) => match.round));
  const recent = played.filter((match) => match.round === lastRound);
  const upcoming = matches.filter((match) => match.status !== 'COMPLETED' && match.teamA && match.teamB).slice(0, 3);
  const leader = standings.table[0];

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_360px] [&>*]:min-w-0">
      <div>
        <h2 className="text-xl font-extrabold">{tournament.status === 'COMPLETED' ? 'Final standings' : 'Standings'}</h2>
        <p className="mb-5 mt-1 text-[13px] text-muted">Win 3 points · Draw 1 point · Loss 0 points</p>
        <StandingsTable rows={standings.table} />
      </div>
      <div className="space-y-4">
        <h2 className="text-xl font-extrabold">{recent.length > 0 ? 'Recent results' : 'Next matches'}</h2>
        {recent.length > 0 && <p className="-mt-3 text-[13px] text-muted">Round {lastRound}</p>}
        {(recent.length > 0 ? recent : upcoming).map((match) => (
          <ResultCard key={match.id} match={match} />
        ))}
        {recent.length === 0 && upcoming.length === 0 && <p className="text-sm text-muted">No match has been played yet.</p>}
        {tournament.status === 'COMPLETED' && leader && (
          <div className="flex items-center justify-between rounded-2xl bg-gradient-to-br from-[#3B2A99] to-[#0E5E73] p-5">
            <div>
              <Crown className="h-7 w-7 text-amber" />
              <p className="mt-4 text-[13px] font-semibold text-text2">Champion</p>
              <p className="text-xl font-extrabold text-white">
                {leader.team.name} · {leader.points} pts
              </p>
            </div>
            <TeamLogo tag={leader.team.tag} size={56} />
          </div>
        )}
        <Link href="/matches" className="block text-sm font-semibold text-primary2 hover:underline">
          See every match →
        </Link>
      </div>
    </div>
  );
}

function ResultCard({ match }: { match: Match }) {
  const done = match.scoreA !== null && match.scoreB !== null;
  const draw = done && match.scoreA === match.scoreB;
  const rows = [
    { team: match.teamA, score: match.scoreA, win: done && match.winnerId === match.teamAId },
    { team: match.teamB, score: match.scoreB, win: done && match.winnerId === match.teamBId },
  ];
  return (
    <Card className="space-y-3 p-4">
      {rows.map((row, index) => (
        <div key={index} className="flex items-center gap-3">
          <TeamLogo tag={row.team?.tag ?? 'TBD'} size={30} />
          <span className="flex-1 truncate text-sm font-semibold">{row.team?.name ?? 'TBD'}</span>
          {index === 1 && draw && <span className="text-[11px] font-bold text-amber">Draw</span>}
          <span className={`text-lg font-black ${row.win ? 'text-green' : 'text-text2'}`}>{row.score ?? '-'}</span>
        </div>
      ))}
    </Card>
  );
}
