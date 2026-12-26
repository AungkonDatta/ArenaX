import type { Metadata } from 'next';
import Link from 'next/link';
import { CalendarClock, CalendarDays, Check, Clock, Flag, Mail, Swords, Users } from 'lucide-react';
import { getMatches, getMyTeams, getTeamRegistrations, getTournament, safe } from '@/lib/data';
import { formatDateTime, formatShortDate, roundName } from '@/lib/format';
import { getSession } from '@/lib/session';
import type { Match, TeamRegistration, TeamSummary, Tournament } from '@/lib/types';
import { TeamLogo } from '@/components/ui/avatar';
import { MatchStatusBadge, RegistrationStatusBadge, RoleBadge } from '@/components/ui/badge';
import { Card, StatCard } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { CreateTeamButton } from '@/components/player/create-team-button';
import { WithdrawButton } from '@/components/player/withdraw-button';

export const metadata: Metadata = { title: 'Player dashboard' };

interface Row extends TeamRegistration {
  team: TeamSummary;
  details: Tournament | null;
}

interface Upcoming {
  match: Match;
  tournament: Tournament;
  mine: TeamSummary;
  label: string;
}

export default async function PlayerDashboard() {
  const session = (await getSession())!;
  const teams = await getMyTeams(session.id);
  const lists = await Promise.all(teams.map((team) => safe(getTeamRegistrations(team.id), [] as TeamRegistration[])));
  const ids = Array.from(new Set(lists.flat().map((item) => item.tournament.id)));
  const details = await Promise.all(ids.map((id) => safe(getTournament(id), null as Tournament | null)));
  const byId = new Map(details.filter((item): item is Tournament => item !== null).map((item) => [item.id, item]));

  const rows: Row[] = lists
    .flatMap((list, index) => list.map((item) => ({ ...item, team: teams[index], details: byId.get(item.tournament.id) ?? null })))
    .sort((a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime());

  const live = rows.filter((row) => row.status === 'APPROVED' && row.tournament.status === 'ONGOING' && row.details);
  const matchLists = await Promise.all(live.map((row) => safe(getMatches(row.tournament.id), [] as Match[])));
  const upcoming: Upcoming[] = [];
  live.forEach((row, index) => {
    const list = matchLists[index];
    const totalRounds = Math.max(0, ...list.map((match) => match.round));
    for (const match of list) {
      if (match.status !== 'COMPLETED' && (match.teamAId === row.team.id || match.teamBId === row.team.id)) {
        const label = row.details!.format === 'SINGLE_ELIMINATION' ? roundName(match.round, totalRounds) : `Round ${match.round}`;
        upcoming.push({ match, tournament: row.details!, mine: row.team, label });
      }
    }
  });
  upcoming.sort((a, b) => {
    const at = a.match.scheduledAt ? new Date(a.match.scheduledAt).getTime() : Infinity;
    const bt = b.match.scheduledAt ? new Date(b.match.scheduledAt).getTime() : Infinity;
    return at - bt;
  });

  const active = rows.filter((row) => row.status !== 'REJECTED' && (row.tournament.status === 'OPEN' || row.tournament.status === 'ONGOING'));
  const pending = rows.filter((row) => row.status === 'PENDING');
  const next = upcoming.find((item) => item.match.scheduledAt);

  return (
    <>
      <PageHeader title={`Welcome back, ${session.name.split(' ')[0]}`} subtitle="Here is what is happening with your teams." actions={<CreateTeamButton />} />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="My teams" value={teams.length} hint="Teams you captain" icon={<Users className="h-5 w-5" />} />
        <StatCard label="Active registrations" value={active.length} hint="In open or live tournaments" icon={<Flag className="h-5 w-5" />} tone="cyan" />
        <StatCard label="Upcoming matches" value={upcoming.length} hint={next ? `Next: ${formatDateTime(next.match.scheduledAt)}` : 'No match scheduled yet'} icon={<Swords className="h-5 w-5" />} tone="pink" />
        <StatCard label="Pending approval" value={pending.length} hint={pending[0]?.tournament.title ?? 'Nothing waiting'} icon={<Clock className="h-5 w-5" />} tone="amber" />
      </div>

      <div className="mt-10 grid gap-8 xl:grid-cols-[1fr_352px] [&>*]:min-w-0">
        <section>
          <h2 className="mb-5 text-xl font-extrabold">My registrations</h2>
          {rows.length === 0 ? (
            <EmptyState icon={<Flag className="h-8 w-8" />} title="No registrations yet" description="Open a tournament and register one of your teams." action={<Link href="/tournaments" className="text-sm font-semibold text-primary2 hover:underline">Browse tournaments →</Link>} />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
              <table className="w-full min-w-[640px] text-left">
                <thead>
                  <tr className="bg-surface2 text-xs font-bold uppercase tracking-[0.08em] text-muted">
                    <th className="px-5 py-3.5">Tournament</th>
                    <th className="px-5 py-3.5">Team</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Registered</th>
                    <th className="px-5 py-3.5">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => {
                    const canWithdraw = new Date(row.tournament.registrationDeadline).getTime() > Date.now() && row.tournament.status === 'OPEN';
                    return (
                      <tr key={row.id} className="border-t border-line">
                        <td className="px-5 py-3.5">
                          <Link href={`/tournaments/${row.tournament.id}`} className="block text-sm font-semibold hover:text-primary2">
                            {row.tournament.title}
                          </Link>
                          <span className="text-xs text-muted">{row.details?.game.name ?? row.tournament.status}</span>
                        </td>
                        <td className="px-5">
                          <span className="flex items-center gap-2.5 text-sm text-text2">
                            <TeamLogo tag={row.team.tag} size={28} />
                            {row.team.name}
                          </span>
                        </td>
                        <td className="px-5">
                          <RegistrationStatusBadge status={row.status} />
                        </td>
                        <td className="px-5 text-sm text-text2">{formatShortDate(row.registeredAt)}</td>
                        <td className="px-5">{canWithdraw ? <WithdrawButton registrationId={row.id} label={row.tournament.title} /> : <span className="text-[13px] text-muted">Closed</span>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-5 text-xl font-extrabold">Upcoming matches</h2>
          <div className="space-y-4">
            {upcoming.slice(0, 3).map((item) => (
              <Card key={item.match.id} className={`p-5 ${item.match.status === 'SCHEDULED' ? 'border-cyan/50' : ''}`}>
                <div className="flex items-center justify-between">
                  <MatchStatusBadge status={item.match.status} />
                  <span className="text-xs font-medium text-muted">{item.label}</span>
                </div>
                <Link href={`/tournaments/${item.tournament.id}`} className="mt-3 block text-sm font-bold hover:text-primary2">
                  {item.tournament.title}
                </Link>
                <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                  <span className="flex min-w-0 items-center gap-2">
                    <TeamLogo tag={item.match.teamA?.tag ?? 'TBD'} size={34} />
                    <span className="truncate text-[13px] font-semibold text-text2">{item.match.teamA?.name ?? 'TBD'}</span>
                  </span>
                  <span className="text-xs font-bold text-muted">vs</span>
                  <span className="flex min-w-0 items-center justify-end gap-2">
                    <span className="truncate text-right text-[13px] font-semibold text-text2">{item.match.teamB?.name ?? 'TBD'}</span>
                    <TeamLogo tag={item.match.teamB?.tag ?? 'TBD'} size={34} />
                  </span>
                </div>
                <p className={`mt-3 flex items-center gap-1.5 text-[11px] font-semibold ${item.match.scheduledAt ? 'text-cyan' : 'text-muted'}`}>
                  <CalendarDays className="h-3.5 w-3.5" />
                  {item.match.scheduledAt ? formatDateTime(item.match.scheduledAt) : 'Waiting for the organizer to schedule'}
                </p>
              </Card>
            ))}
            {upcoming.length === 0 && (
              <div className="flex flex-col items-center rounded-2xl border-[1.5px] border-dashed border-line2 px-6 py-10 text-center">
                <CalendarClock className="h-6 w-6 text-muted" />
                <p className="mt-3 text-sm font-bold text-text2">No match scheduled</p>
                <p className="mt-1 text-xs text-muted">Matches show up when your tournament goes live</p>
              </div>
            )}
          </div>
        </section>
      </div>

      <section className="mt-10">
        <h2 className="mb-5 text-xl font-extrabold">My teams</h2>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {teams.map((team) => (
            <Card key={team.id} className="p-5">
              <div className="flex items-start gap-4">
                <TeamLogo tag={team.tag} size={56} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-lg font-extrabold">{team.name}</p>
                  <p className="text-[13px] text-muted">Tag {team.tag}</p>
                </div>
                <RoleBadge role="PLAYER">Captain</RoleBadge>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-[13px]">
                <span className="flex items-center gap-2 text-text2">
                  <Users className="h-4 w-4 text-muted" />
                  {team.memberCount} player{team.memberCount === 1 ? '' : 's'}
                </span>
                <span className="flex items-center gap-1.5 text-green">
                  <Check className="h-4 w-4" />
                  Captain access
                </span>
              </div>
              <Link href={`/player/teams/${team.id}`} className="mt-4 inline-block text-[13px] font-semibold text-primary2 hover:underline">
                Manage team →
              </Link>
            </Card>
          ))}
          <CreateTeamButton card />
        </div>
      </section>

      <div className="mt-10 flex items-center gap-3 rounded-2xl border border-cyan/35 bg-cyan/[0.08] px-5 py-5 text-sm text-text2">
        <Mail className="h-5 w-5 shrink-0 text-cyan" />
        You get an email when the organizer approves or rejects your registration, and when your match is scheduled.
      </div>
    </>
  );
}
