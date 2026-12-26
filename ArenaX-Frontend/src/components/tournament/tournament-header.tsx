import Link from 'next/link';
import { CalendarDays, Trophy } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatLabel, formatPrize } from '@/lib/format';
import type { Tournament } from '@/lib/types';
import { TournamentStatusBadge } from '@/components/ui/badge';
import { GameBanner } from './game-banner';
import { dateLine } from './tournament-card';

export type DetailTab = 'overview' | 'bracket' | 'standings';

export function TournamentHeader({ tournament, tab, teamCount }: { tournament: Tournament; tab: DetailTab; teamCount?: number }) {
  const tabs: { key: DetailTab; label: string }[] =
    tournament.format === 'SINGLE_ELIMINATION'
      ? [
          { key: 'overview', label: 'Overview' },
          { key: 'bracket', label: 'Bracket' },
        ]
      : [
          { key: 'overview', label: 'Overview' },
          { key: 'standings', label: 'Standings' },
        ];
  const tags = [tournament.game.name, formatLabel(tournament.format), ...(teamCount ? [`${teamCount} teams`] : [])];

  return (
    <div>
      <div className="relative h-[280px]">
        <GameBanner game={tournament.game.name} className="absolute inset-0" textClass="text-[120px] sm:text-[200px] bottom-0" />
        <div className="absolute inset-x-0 bottom-0 h-[130px] bg-gradient-to-b from-transparent to-bg" />
        <div className="relative mx-auto flex h-full max-w-page flex-col px-4 pb-6 pt-8 sm:px-6 lg:px-0">
          <p className="text-[13px] font-medium text-white/75">
            <Link href="/tournaments" className="hover:text-white">
              Tournaments
            </Link>{' '}
            / {tournament.title}
          </p>
          <div className="mt-auto">
            <div className="flex flex-wrap items-center gap-2">
              <TournamentStatusBadge status={tournament.status} solid />
              {tags.map((tag) => (
                <span key={tag} className="rounded-full bg-bg/60 px-3 py-1 text-xs font-semibold text-white">
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="mt-4 text-[32px] font-black leading-tight tracking-tight sm:text-[44px]">{tournament.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <span className="flex items-center gap-2 font-medium text-text2">
                <CalendarDays className="h-[18px] w-[18px]" />
                {dateLine(tournament)}
              </span>
              <span className="flex items-center gap-2 font-semibold">
                <Trophy className="h-[18px] w-[18px] text-amber" />
                {tournament.prizePool === null ? 'No prize pool' : `Prize ${formatPrize(tournament.prizePool)}`}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-page px-4 sm:px-6 lg:px-0">
        <nav className="mt-6 flex gap-10 border-b border-line">
          {tabs.map((item) => (
            <Link
              key={item.key}
              href={item.key === 'overview' ? `/tournaments/${tournament.id}` : `/tournaments/${tournament.id}?tab=${item.key}`}
              className={cn(
                'relative pb-4 text-[15px]',
                tab === item.key ? 'font-semibold text-text after:absolute after:-bottom-px after:left-0 after:h-[3px] after:w-full after:rounded-full after:bg-primary' : 'font-medium text-muted hover:text-text',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
