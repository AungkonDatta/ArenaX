import type { Metadata } from 'next';
import Link from 'next/link';
import { CalendarDays, Flag, List, Pencil, Plus, Trophy } from 'lucide-react';
import { getMatches, getOwnTournaments, getTournamentRegistrations, safe } from '@/lib/data';
import { formatLabel, formatShortDate } from '@/lib/format';
import { getSession } from '@/lib/session';
import type { Match, Registration, Tournament } from '@/lib/types';
import { Alert } from '@/components/ui/alert';
import { TournamentStatusBadge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Card, StatCard } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { Progress } from '@/components/ui/progress';
import { GameIcon } from '@/components/tournament/game-banner';
import { dateLine } from '@/components/tournament/tournament-card';
import { TournamentRowActions } from '@/components/organizer/tournament-row-actions';

export const metadata: Metadata = { title: 'Organizer dashboard' };

export default async function OrganizerDashboard({ searchParams }: { searchParams: Promise<{ created?: string }> }) {
  const { created } = await searchParams;
  const session = (await getSession())!;
  const tournaments = await getOwnTournaments(session.id);
  const registrations = await Promise.all(
    tournaments.map((tournament) => (tournament.status === 'DRAFT' ? Promise.resolve([] as Registration[]) : safe(getTournamentRegistrations(tournament.id), [] as Registration[]))),
  );
  const live = tournaments.filter((tournament) => tournament.status === 'ONGOING');
  const liveMatches = await Promise.all(live.map((tournament) => safe(getMatches(tournament.id), [] as Match[])));

  const taken = registrations.map((list) => list.filter((item) => item.status !== 'REJECTED').length);
  const pending = registrations.map((list) => list.filter((item) => item.status === 'PENDING').length);
  const totalPending = pending.reduce((sum, value) => sum + value, 0);
  const scheduled = liveMatches.flat().filter((match) => match.status === 'SCHEDULED');
  const awaiting = liveMatches.flat().filter((match) => match.status !== 'COMPLETED' && match.teamAId && match.teamBId);
  const counts = {
    open: tournaments.filter((item) => item.status === 'OPEN').length,
    live: live.length,
    done: tournaments.filter((item) => item.status === 'COMPLETED').length,
    draft: tournaments.filter((item) => item.status === 'DRAFT').length,
  };

  const attention: { icon: React.ReactNode; tone: string; title: string; text: string; href: string; action: string }[] = [];
  tournaments.forEach((tournament, index) => {
    if (pending[index] > 0) {
      attention.push({
        icon: <List className="h-5 w-5" />,
        tone: 'bg-amber/15 text-amber',
        title: `${pending[index]} team${pending[index] === 1 ? '' : 's'} waiting in ${tournament.title}`,
        text: `Approve or reject before ${formatShortDate(tournament.registrationDeadline)}`,
        href: `/organizer/tournaments/${tournament.id}/registrations`,
        action: 'Review',
      });
    }
  });
  live.forEach((tournament, index) => {
    const ready = liveMatches[index].filter((match) => match.status !== 'COMPLETED' && match.teamAId && match.teamBId);
    if (ready.length > 0) {
      attention.push({
        icon: <CalendarDays className="h-5 w-5" />,
        tone: 'bg-cyan/15 text-cyan',
        title: `${ready.length} match${ready.length === 1 ? '' : 'es'} ready in ${tournament.title}`,
        text: 'Schedule them or enter the results',
        href: `/organizer/tournaments/${tournament.id}/matches`,
        action: 'Open matches',
      });
    }
  });
  tournaments
    .filter((tournament) => tournament.status === 'DRAFT')
    .forEach((tournament) =>
      attention.push({
        icon: <Flag className="h-5 w-5" />,
        tone: 'bg-green/15 text-green',
        title: `${tournament.title} is still a draft`,
        text: 'Open registration so teams can join',
        href: `/tournaments/${tournament.id}`,
        action: 'View',
      }),
    );

  return (
    <>
      <PageHeader
        title="Organizer dashboard"
        subtitle="Manage your tournaments, registrations and results."
        actions={
          <ButtonLink href="/organizer/tournaments/new" icon={<Plus className="h-5 w-5" />}>
            Create tournament
          </ButtonLink>
        }
      />
      {created && (
        <Alert kind="info" className="mb-6">
          Your tournament was saved as a Draft. Press <strong>Open registration</strong> in the table below when you are ready.
        </Alert>
      )}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="My tournaments" value={tournaments.length} hint={`${counts.open} open · ${counts.live} live · ${counts.done} done${counts.draft ? ` · ${counts.draft} draft` : ''}`} icon={<Trophy className="h-5 w-5" />} />
        <StatCard label="Pending registrations" value={totalPending} hint={totalPending ? 'Needs your review' : 'All reviewed'} icon={<List className="h-5 w-5" />} tone="amber" />
        <StatCard label="Scheduled matches" value={scheduled.length} hint="In your live tournaments" icon={<CalendarDays className="h-5 w-5" />} tone="cyan" />
        <StatCard label="Results to enter" value={awaiting.length} hint="Matches with both teams known" icon={<Pencil className="h-5 w-5" />} tone="pink" />
      </div>

      <h2 className="mb-5 mt-10 text-xl font-extrabold">My tournaments</h2>
      {tournaments.length === 0 ? (
        <EmptyState icon={<Trophy className="h-8 w-8" />} title="No tournaments yet" description="Create your first tournament. It starts as a draft." action={<ButtonLink href="/organizer/tournaments/new">Create tournament</ButtonLink>} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full min-w-[900px] text-left">
            <thead>
              <tr className="bg-surface2 text-xs font-bold uppercase tracking-[0.08em] text-muted">
                <th className="px-5 py-3.5">Tournament</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Teams</th>
                <th className="px-5 py-3.5">Pending</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tournaments.map((tournament: Tournament, index) => (
                <tr key={tournament.id} className="border-t border-line">
                  <td className="px-5 py-4">
                    <span className="flex items-center gap-3">
                      <GameIcon game={tournament.game.name} size={36} />
                      <span>
                        <Link href={`/tournaments/${tournament.id}`} className="block text-sm font-semibold hover:text-primary2">
                          {tournament.title}
                        </Link>
                        <span className="text-xs text-muted">
                          {tournament.game.name} · {formatLabel(tournament.format)}
                        </span>
                      </span>
                    </span>
                  </td>
                  <td className="px-5">
                    <TournamentStatusBadge status={tournament.status} />
                  </td>
                  <td className="w-36 px-5">
                    <p className="mb-1.5 text-[13px] font-semibold">
                      {taken[index]} / {tournament.maxTeams}
                    </p>
                    <Progress value={taken[index] / tournament.maxTeams} />
                  </td>
                  <td className="px-5">
                    {pending[index] ? (
                      <span className="inline-flex h-6 min-w-[30px] items-center justify-center rounded-full bg-amber/15 px-2 text-xs font-bold text-amber">{pending[index]}</span>
                    ) : (
                      <span className="text-sm text-muted">-</span>
                    )}
                  </td>
                  <td className="px-5 text-sm text-text2">{dateLine(tournament)}</td>
                  <td className="px-5">
                    <TournamentRowActions id={tournament.id} title={tournament.title} status={tournament.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {attention.length > 0 && (
        <>
          <h2 className="mb-5 mt-10 text-xl font-extrabold">Needs attention</h2>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {attention.slice(0, 6).map((item) => (
              <Card key={item.title} className="p-5">
                <div className="flex items-start justify-between">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.tone}`}>{item.icon}</span>
                  <Link href={item.href} className="text-[13px] font-semibold text-primary2 hover:underline">
                    {item.action} →
                  </Link>
                </div>
                <p className="mt-4 text-sm font-bold leading-5">{item.title}</p>
                <p className="mt-2 text-xs text-muted">{item.text}</p>
              </Card>
            ))}
          </div>
        </>
      )}
    </>
  );
}
