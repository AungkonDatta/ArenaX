import Link from 'next/link';
import { CalendarDays, Trophy, Users } from 'lucide-react';
import { formatLabel, formatShortDate, formatPrize } from '@/lib/format';
import type { Tournament } from '@/lib/types';
import { TournamentStatusBadge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { GameBanner } from './game-banner';
import { tournamentCta } from './tournament-link';

export function dateLine(tournament: Tournament) {
  if (tournament.status === 'COMPLETED') {
    return `Started ${formatShortDate(tournament.startDate ?? tournament.registrationDeadline)}`;
  }
  if (tournament.status === 'ONGOING') {
    return tournament.startDate ? `Started ${formatShortDate(tournament.startDate)}` : 'Matches running';
  }
  return `Deadline ${formatShortDate(tournament.registrationDeadline)}`;
}

export function TournamentCard({ tournament, className = '' }: { tournament: Tournament; className?: string }) {
  const cta = tournamentCta(tournament);
  const size = tournament.game.teamSize;
  return (
    <article className={`flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition hover:-translate-y-0.5 hover:border-line2 ${className}`}>
      <Link href={`/tournaments/${tournament.id}`} className="relative block">
        <GameBanner game={tournament.game.name} className="h-[150px]" />
        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
          <TournamentStatusBadge status={tournament.status} solid />
          <span className="rounded-full bg-bg/60 px-3 py-1 text-xs font-semibold text-white">{tournament.game.name}</span>
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <Link href={`/tournaments/${tournament.id}`} className="line-clamp-1 text-lg font-bold hover:text-primary2">
          {tournament.title}
        </Link>
        <p className="mt-1 text-[13px] text-muted">
          {formatLabel(tournament.format)} • {size}v{size}
        </p>
        <p className="mt-3 flex items-center gap-2 border-b border-line pb-3 text-[13px] font-medium text-text2">
          <Users className="h-4 w-4 text-muted" />
          Up to {tournament.maxTeams} teams
        </p>
        <div className="mt-3 flex items-center justify-between gap-2 text-[13px]">
          <span className="flex items-center gap-2 font-medium text-text2">
            <CalendarDays className="h-4 w-4 text-muted" />
            {dateLine(tournament)}
          </span>
          <span className="flex items-center gap-2 font-semibold">
            <Trophy className="h-4 w-4 text-amber" />
            {formatPrize(tournament.prizePool)}
          </span>
        </div>
        <ButtonLink href={cta.href} variant={cta.primary ? 'primary' : 'secondary'} size="md" className="mt-5 h-[42px] w-full text-sm">
          {cta.label}
        </ButtonLink>
      </div>
    </article>
  );
}
