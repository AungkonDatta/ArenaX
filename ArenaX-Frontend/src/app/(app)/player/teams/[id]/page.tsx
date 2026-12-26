import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Flag, Lock, Shield } from 'lucide-react';
import { ApiError } from '@/lib/api';
import { getTeam, getTeamRegistrations, getTournament, parseId, safe } from '@/lib/data';
import { formatDate, formatShortDate } from '@/lib/format';
import { getSession } from '@/lib/session';
import type { TeamDetail, TeamRegistration, Tournament } from '@/lib/types';
import { Avatar, TeamLogo } from '@/components/ui/avatar';
import { Badge, RegistrationStatusBadge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { GameIcon } from '@/components/tournament/game-banner';
import { resultsTab } from '@/components/tournament/tournament-link';
import { AddMemberForm } from '@/components/player/add-member-form';
import { RemoveMemberButton } from '@/components/player/remove-member-button';
import { TeamActions } from '@/components/player/team-actions';
import { WithdrawButton } from '@/components/player/withdraw-button';

export const metadata: Metadata = { title: 'Manage team' };

export default async function TeamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const teamId = parseId(id);
  if (!teamId) {
    notFound();
  }
  let team: TeamDetail;
  try {
    team = await getTeam(teamId);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }
  const session = (await getSession())!;
  const isCaptain = team.captain.id === session.id;
  const registrations = isCaptain ? await safe(getTeamRegistrations(team.id), [] as TeamRegistration[]) : [];
  const details = await Promise.all(registrations.map((item) => safe(getTournament(item.tournament.id), null as Tournament | null)));
  const locked = registrations.some((item) => item.status === 'APPROVED' && item.tournament.status === 'ONGOING');

  return (
    <>
      <p className="text-[13px] font-medium text-muted">
        <Link href="/player/dashboard" className="hover:text-text">
          Dashboard
        </Link>{' '}
        / {team.name}
      </p>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-6">
        <div className="flex items-center gap-5">
          <TeamLogo tag={team.tag} size={72} />
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-[30px] font-black tracking-tight">{team.name}</h1>
              {isCaptain && <Badge tone="cyan" dot={false}>You are captain</Badge>}
            </div>
            <p className="mt-1 text-sm text-muted">
              Tag {team.tag} · Captain {team.captain.name} · Created {formatDate(team.createdAt)}
            </p>
          </div>
        </div>
        {isCaptain && <TeamActions team={{ id: team.id, name: team.name, tag: team.tag }} locked={locked} />}
      </div>

      <div className="mt-10 grid gap-8 xl:grid-cols-[1fr_352px] [&>*]:min-w-0">
        <section>
          <h2 className="text-xl font-extrabold">Roster</h2>
          <p className="mb-5 mt-1 text-[13px] text-muted">
            {team.members.length} player{team.members.length === 1 ? '' : 's'}. A tournament accepts the team only if this number matches the game team size.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="bg-surface2 text-xs font-bold uppercase tracking-[0.08em] text-muted">
                  <th className="px-5 py-3.5">Player</th>
                  <th className="px-5 py-3.5">In-game name</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Joined</th>
                  {isCaptain && <th className="px-5 py-3.5">Action</th>}
                </tr>
              </thead>
              <tbody>
                {team.members.map((member) => {
                  const captain = member.userId === team.captain.id;
                  return (
                    <tr key={member.userId} className="border-t border-line">
                      <td className="px-5 py-3.5">
                        <span className="flex items-center gap-3">
                          <Avatar name={member.name} seed={member.userId} size={36} />
                          <span>
                            <span className="block text-sm font-semibold">{member.name}</span>
                            <span className="block text-xs text-muted">ID #{member.userId}</span>
                          </span>
                        </span>
                      </td>
                      <td className="px-5 text-sm text-text2">{member.inGameName ?? '-'}</td>
                      <td className="px-5">{captain ? <Badge tone="pink" dot={false}>Captain</Badge> : member.inGameRole ? <Badge tone="cyan" dot={false}>{member.inGameRole}</Badge> : <span className="text-sm text-muted">-</span>}</td>
                      <td className="px-5 text-sm text-text2">{formatShortDate(member.joinedAt)}</td>
                      {isCaptain && (
                        <td className="px-5">
                          {captain ? (
                            <span className="flex items-center gap-2 text-[13px] text-muted">
                              <Lock className="h-4 w-4" /> Captain
                            </span>
                          ) : (
                            <RemoveMemberButton teamId={team.id} userId={member.userId} name={member.name} />
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-4 flex items-center gap-2 text-[13px] text-muted">
            <Shield className="h-4 w-4" /> Only the captain can add or remove players. The captain cannot be removed.
          </p>
        </section>
        {isCaptain && (
          <aside>
            <AddMemberForm teamId={team.id} />
          </aside>
        )}
      </div>

      {isCaptain && (
        <section className="mt-12">
          <h2 className="text-xl font-extrabold">Team registrations</h2>
          <p className="mb-5 mt-1 text-[13px] text-muted">Tournaments this team has entered.</p>
          {registrations.length === 0 ? (
            <EmptyState icon={<Flag className="h-8 w-8" />} title="Not registered anywhere yet" description="Open a tournament page and register this team." />
          ) : (
            <div className="space-y-3">
              {registrations.map((item, index) => {
                const tournament = details[index];
                const open = item.tournament.status === 'OPEN' && new Date(item.tournament.registrationDeadline).getTime() > Date.now();
                return (
                  <Card key={item.id} className="flex flex-wrap items-center gap-x-8 gap-y-3 p-5">
                    <span className="flex min-w-[240px] flex-1 items-center gap-4">
                      {tournament && <GameIcon game={tournament.game.name} />}
                      <span>
                        <Link href={`/tournaments/${item.tournament.id}`} className="block text-[15px] font-bold hover:text-primary2">
                          {item.tournament.title}
                        </Link>
                        <span className="text-xs text-muted">{tournament?.game.name}</span>
                      </span>
                    </span>
                    <RegistrationStatusBadge status={item.status} />
                    <span className="w-28 text-[13px] text-text2">{item.seed ? `Seed ${item.seed}` : 'Seed not set'}</span>
                    <span className="w-40 text-[13px] text-text2">{open ? `Deadline ${formatShortDate(item.tournament.registrationDeadline)}` : 'Deadline closed'}</span>
                    <span className="ml-auto">
                      {open ? (
                        <WithdrawButton registrationId={item.id} label={item.tournament.title} />
                      ) : item.status === 'REJECTED' ? (
                        <span className="text-[13px] text-muted">Rejected by organizer</span>
                      ) : tournament && item.tournament.status !== 'OPEN' ? (
                        <Link href={`/tournaments/${item.tournament.id}?tab=${resultsTab(tournament)}`} className="text-[13px] font-semibold text-primary2 hover:underline">
                          View {resultsTab(tournament)} →
                        </Link>
                      ) : null}
                    </span>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      )}
    </>
  );
}
