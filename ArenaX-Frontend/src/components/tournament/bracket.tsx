import { Crown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatDateTime, roundName } from '@/lib/format';
import type { Match } from '@/lib/types';
import { isBye } from './match-card';

const SLOT = 92;

function BracketMatch({ match }: { match: Match }) {
  const bye = isBye(match);
  const scheduled = match.status === 'SCHEDULED';
  const rows = [
    { team: match.teamA, id: match.teamAId, score: match.scoreA },
    { team: match.teamB, id: match.teamBId, score: match.scoreB },
  ];
  return (
    <div className="relative w-[230px]">
      {scheduled && <p className="absolute -top-5 right-0 text-[11px] font-semibold text-cyan">{formatDateTime(match.scheduledAt)}</p>}
      <div className={cn('overflow-hidden rounded-xl border bg-surface', scheduled ? 'border-cyan/70' : 'border-line')}>
        {rows.map((row, index) => {
          const winner = match.winnerId !== null && match.winnerId === row.id;
          const loser = match.status === 'COMPLETED' && match.winnerId !== null && !winner;
          return (
            <div key={index} className={cn('relative flex h-9 items-center justify-between gap-2 px-3.5', index === 0 && 'border-b border-line')}>
              {winner && <span className="absolute inset-y-1 left-0 w-[3px] rounded-full bg-green" />}
              <span className={cn('truncate text-[13px]', winner ? 'font-bold text-text' : loser ? 'text-muted' : row.team ? 'font-medium text-text' : 'text-muted')}>
                {row.team?.name ?? (bye ? 'Bye' : 'TBD')}
              </span>
              <span className={cn('text-[13px] font-extrabold', winner ? 'text-green' : 'text-text2')}>{row.score ?? (bye && row.team ? '' : '-')}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Bracket({ matches }: { matches: Match[] }) {
  const totalRounds = Math.max(...matches.map((match) => match.round));
  const rounds = Array.from({ length: totalRounds }, (_, index) =>
    matches.filter((match) => match.round === index + 1).sort((a, b) => a.matchNo - b.matchNo),
  );
  const firstCount = Math.max(rounds[0]?.length ?? 1, 1);
  const height = firstCount * SLOT;
  const final = rounds[totalRounds - 1]?.[0];
  const champion = final?.status === 'COMPLETED' ? final.winner : null;

  return (
    <div className="no-scrollbar overflow-x-auto pb-4">
      <div className="flex min-w-max gap-[60px]">
        {rounds.map((roundMatches, roundIndex) => {
          const isLast = roundIndex === rounds.length - 1;
          const groups: Match[][] = [];
          if (isLast) {
            groups.push(roundMatches);
          } else {
            for (let i = 0; i < roundMatches.length; i += 2) {
              groups.push(roundMatches.slice(i, i + 2));
            }
          }
          return (
            <div key={roundIndex} className="flex flex-col">
              <p className="mb-6 text-[13px] font-bold uppercase tracking-[0.1em] text-muted">{roundName(roundIndex + 1, totalRounds)}</p>
              <div className="flex flex-col" style={{ height }}>
                {groups.map((group, groupIndex) => (
                  <div key={groupIndex} className="relative flex flex-1 flex-col">
                    {group.map((match) => (
                      <div key={match.id} className="flex flex-1 items-center">
                        <BracketMatch match={match} />
                      </div>
                    ))}
                    {!isLast && group.length === 2 && (
                      <>
                        <span className="absolute left-[230px] top-1/4 h-1/2 w-[30px] rounded-r-md border-y border-r border-line2" />
                        <span className="absolute left-[260px] top-1/2 h-px w-[30px] bg-line2" />
                      </>
                    )}
                    {!isLast && group.length === 1 && <span className="absolute left-[230px] top-1/2 h-px w-[60px] bg-line2" />}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        <div className="flex flex-col justify-center pt-11">
          <div className="w-[230px] rounded-2xl bg-gradient-to-br from-[#3B2A99] to-[#0E5E73] p-5">
            <Crown className="h-7 w-7 text-amber" />
            <p className="mt-5 text-[13px] font-semibold text-text2">Champion</p>
            <p className="text-lg font-extrabold text-white">{champion?.name ?? 'To be decided'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
