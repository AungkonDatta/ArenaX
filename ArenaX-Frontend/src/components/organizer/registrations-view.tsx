import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, Clock, Inbox, Trophy } from 'lucide-react';
import { ApiError } from '@/lib/api';
import { getOwnTournaments, getTournament, getTournamentRegistrations } from '@/lib/data';
import { formatShortDate } from '@/lib/format';
import { getSession } from '@/lib/session';
import type { RegistrationStatus, Tournament } from '@/lib/types';
import { Alert } from '@/components/ui/alert';
import { TeamLogo } from '@/components/ui/avatar';
import { RegistrationStatusBadge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { TournamentSelect } from '@/components/tournament/tournament-select';
import { GenerateBracketButton } from '@/components/organizer/generate-bracket-button';
import { RegistrationActions } from '@/components/organizer/registration-actions';

const FILTERS: { label: string; value?: RegistrationStatus }[] = [
  { label: 'All' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Rejected', value: 'REJECTED' },
];

export async function RegistrationsView({ tournamentId, statusParam }: { tournamentId: number; statusParam?: string }) {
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
  const [registrations, own] = await Promise.all([getTournamentRegistrations(tournament.id), getOwnTournaments(session.id)]);
  const options = own.filter((item) => item.status !== 'DRAFT');
  const status = FILTERS.find((item) => item.value === statusParam?.toUpperCase())?.value;
  const visible = registrations.filter((item) => !status || item.status === status);
  const count = (value: RegistrationStatus) => registrations.filter((item) => item.status === value).length;
  const approved = registrations.filter((item) => item.status === 'APPROVED');
  const taken = registrations.filter((item) => item.status !== 'REJECTED').length;
  const editable = tournament.status === 'OPEN';
  const seeded = approved.filter((item) => item.seed !== null).length;

  return (
    <>
      <PageHeader
        title="Registrations"
        subtitle={`${tournament.title} · ${taken} / ${tournament.maxTeams} slots taken · deadline ${formatShortDate(tournament.registrationDeadline)}`}
        actions={options.length > 0 ? <TournamentSelect options={options.map((item) => ({ id: item.id, title: item.title }))} value={tournament.id} basePath="/organizer/registrations" param="tournament" /> : undefined}
      />
      <div className="mb-6 flex flex-wrap gap-2.5">
        {FILTERS.map((item) => {
          const active = item.value === status;
          const total = item.value ? count(item.value) : registrations.length;
          return (
            <Link
              key={item.label}
              href={`/organizer/tournaments/${tournament.id}/registrations${item.value ? `?status=${item.value.toLowerCase()}` : ''}`}
              className={`inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-semibold ${active ? 'border-primary bg-primary text-white' : 'border-line bg-surface text-text2 hover:border-line2'}`}
            >
              {item.label}
              <span className={`rounded-full px-1.5 text-[11px] font-bold ${active ? 'bg-white/20' : 'bg-surface3'}`}>{total}</span>
            </Link>
          );
        })}
      </div>
      {!editable && (
        <Alert kind="info" className="mb-6">
          Registrations can only be reviewed while the tournament is open. This tournament is {tournament.status.toLowerCase()}.
        </Alert>
      )}
      {visible.length === 0 ? (
        <EmptyState icon={<Inbox className="h-8 w-8" />} title="No registrations here" description={status ? 'No registration has this status.' : 'Teams have not registered yet. Share the tournament link with players.'} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="bg-surface2 text-xs font-bold uppercase tracking-[0.08em] text-muted">
                <th className="px-5 py-3.5">Team</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Registered</th>
                <th className="px-5 py-3.5">Seed and actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <tr key={item.id} className="border-t border-line">
                  <td className="px-5 py-3.5">
                    <span className="flex items-center gap-3">
                      <TeamLogo tag={item.team.tag} size={34} />
                      <span>
                        <span className="block text-sm font-semibold">{item.team.name}</span>
                        <span className="block text-xs text-muted">Tag {item.team.tag}</span>
                      </span>
                    </span>
                  </td>
                  <td className="px-5">
                    <RegistrationStatusBadge status={item.status} />
                  </td>
                  <td className="px-5 text-sm text-text2">{formatShortDate(item.registeredAt)}</td>
                  <td className="px-5">
                    <RegistrationActions id={item.id} status={item.status} seed={item.seed} maxSeed={tournament.maxTeams} editable={editable} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editable && (
        <Card className="relative mt-8 overflow-hidden p-7">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_80%_at_10%_50%,rgba(124,92,255,0.2),transparent_70%)]" />
          <div className="relative flex flex-wrap items-center gap-6">
            <span className="flex h-[52px] w-[52px] items-center justify-center rounded-2xl bg-primary/20 text-primary2">
              <Trophy className="h-6 w-6" />
            </span>
            <div className="flex-1">
              <p className="text-lg font-extrabold">Ready to generate the {tournament.format === 'SINGLE_ELIMINATION' ? 'bracket' : 'fixtures'}?</p>
              <p className="mt-1 text-sm text-text2">Uses approved teams ordered by seed. Needs at least 2 approved teams. The tournament then goes live.</p>
              <div className="mt-3 flex flex-wrap gap-x-8 gap-y-2 text-[13px] text-text2">
                <span className="flex items-center gap-2">
                  {approved.length >= 2 ? <Check className="h-4 w-4 text-green" /> : <Clock className="h-4 w-4 text-amber" />}
                  {approved.length} approved team{approved.length === 1 ? '' : 's'}
                </span>
                <span className="flex items-center gap-2">
                  {seeded === approved.length && approved.length > 0 ? <Check className="h-4 w-4 text-green" /> : <Clock className="h-4 w-4 text-amber" />}
                  {seeded} of {approved.length} seeded
                </span>
                {count('PENDING') > 0 && (
                  <span className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-amber" />
                    {count('PENDING')} registration{count('PENDING') === 1 ? '' : 's'} still pending
                  </span>
                )}
              </div>
            </div>
            <GenerateBracketButton tournamentId={tournament.id} disabled={approved.length < 2} label={tournament.format === 'SINGLE_ELIMINATION' ? 'Generate bracket' : 'Generate fixtures'} />
          </div>
        </Card>
      )}
    </>
  );
}
