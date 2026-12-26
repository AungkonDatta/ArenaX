import Link from 'next/link';
import { Trophy, Users } from 'lucide-react';
import { formatPrize } from '@/lib/format';
import type { Match, Tournament } from '@/lib/types';
import { TeamLogo } from '@/components/ui/avatar';
import { Badge, TournamentStatusBadge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { GameBanner } from '@/components/tournament/game-banner';
import { resultsTab } from '@/components/tournament/tournament-link';

export function FeaturedCard({ tournament, match, teamCount }: { tournament: Tournament; match: Match | null; teamCount: number }) {
  const tab = resultsTab(tournament);
  return (
    <div className="relative">
      <div className="absolute inset-0 translate-x-5 translate-y-5 rounded-[28px] bg-primary/20" />
      <div className="relative overflow-hidden rounded-[28px] border border-line2 bg-surface">
        <Link href={`/tournaments/${tournament.id}`} className="relative block">
          <GameBanner game={tournament.game.name} className="h-[220px] sm:h-[260px]" textClass="text-[110px] sm:text-[140px]" />
          <div className="absolute left-6 top-6">
            <TournamentStatusBadge status={tournament.status} solid />
          </div>
          <div className="absolute bottom-6 left-6 right-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/85">Featured · {tournament.game.name}</p>
            <p className="mt-2 line-clamp-1 text-[26px] font-extrabold text-white sm:text-[30px]">{tournament.title}</p>
          </div>
        </Link>
        <div className="p-6">
          {match && match.scoreA !== null ? (
            <>
              <p className="text-[13px] font-medium text-muted">Latest result</p>
              <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <span className="flex min-w-0 flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
                  <TeamLogo tag={match.teamA?.tag ?? 'TBD'} size={48} />
                  <span className="max-w-full truncate text-sm font-bold sm:text-base">{match.teamA?.name}</span>
                </span>
                <span className="text-[28px] font-black sm:text-[32px]">
                  {match.scoreA} : {match.scoreB}
                </span>
                <span className="flex min-w-0 flex-col-reverse items-end gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
                  <span className="max-w-full truncate text-right text-sm font-bold sm:text-base">{match.teamB?.name}</span>
                  <TeamLogo tag={match.teamB?.tag ?? 'TBD'} size={48} />
                </span>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between rounded-xl border border-line bg-bg2 px-4 py-3">
              <span className="text-sm text-text2">No result yet. The first matches are coming up.</span>
              <Badge tone="cyan">Upcoming</Badge>
            </div>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-line pt-5 text-sm">
            <span className="flex items-center gap-2 font-medium text-text2">
              <Users className="h-[18px] w-[18px] text-muted" />
              {teamCount} teams
            </span>
            <span className="flex items-center gap-2 font-semibold">
              <Trophy className="h-[18px] w-[18px] text-amber" />
              {formatPrize(tournament.prizePool)}
            </span>
            <ButtonLink href={`/tournaments/${tournament.id}?tab=${tab}`} size="sm" className="ml-auto h-11 px-5">
              {tab === 'bracket' ? 'Watch bracket' : 'View standings'}
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}
