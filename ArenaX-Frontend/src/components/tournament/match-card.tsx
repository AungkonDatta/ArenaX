import { MATCH_STATUS } from '@/lib/format';
import type { Match } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { TeamLogo } from '@/components/ui/avatar';

export function isBye(match: Match) {
  return match.status === 'COMPLETED' && (!match.teamAId || !match.teamBId) && match.scoreA === null;
}

export function MatchCard({ match, meta }: { match: Match; meta: string }) {
  const done = match.status === 'COMPLETED' && match.scoreA !== null;
  const bye = isBye(match);
  const status = MATCH_STATUS[match.status];
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-center justify-between gap-3">
        <Badge tone={bye ? 'muted' : status.tone}>{bye ? 'Bye' : status.label}</Badge>
        <span className="truncate text-xs font-medium text-muted">{meta}</span>
      </div>
      <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <TeamSide team={match.teamA} winner={done && match.winnerId === match.teamAId} />
        <span className="text-center text-2xl font-extrabold">{done ? `${match.scoreA} : ${match.scoreB}` : <span className="text-xl">VS</span>}</span>
        <TeamSide team={match.teamB} winner={done && match.winnerId === match.teamBId} right />
      </div>
    </div>
  );
}

function TeamSide({ team, winner, right }: { team: Match['teamA']; winner: boolean; right?: boolean }) {
  return (
    <div className={`flex min-w-0 flex-col gap-2 ${right ? 'items-end text-right' : 'items-start'}`}>
      <TeamLogo tag={team?.tag ?? 'TBD'} size={44} />
      <span className={`max-w-full truncate text-sm ${winner ? 'font-bold text-green' : 'font-semibold text-text'}`}>{team?.name ?? 'TBD'}</span>
    </div>
  );
}
