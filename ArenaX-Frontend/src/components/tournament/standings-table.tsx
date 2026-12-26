import { cn } from '@/lib/cn';
import type { StandingRow } from '@/lib/types';
import { TeamLogo } from '@/components/ui/avatar';

const medals = ['bg-amber text-bg', 'bg-[#C0C6DD] text-bg', 'bg-[#D97745] text-bg'];

export function StandingsTable({ rows, compact }: { rows: StandingRow[]; compact?: boolean }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="w-full min-w-[520px] text-left">
        <thead>
          <tr className="bg-surface2 text-xs font-bold uppercase tracking-[0.08em] text-muted">
            <th className="px-5 py-3.5">#</th>
            <th className="px-5 py-3.5">Team</th>
            <th className="px-3 py-3.5 text-center">P</th>
            <th className="px-3 py-3.5 text-center">W</th>
            <th className="px-3 py-3.5 text-center">D</th>
            <th className="px-3 py-3.5 text-center">L</th>
            <th className="px-5 py-3.5 text-center">Pts</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.team.id} className="border-t border-line">
              <td className={cn('px-5', compact ? 'py-3' : 'py-4')}>
                <span className={cn('inline-flex h-7 w-7 items-center justify-center rounded-lg text-[13px] font-extrabold', medals[row.rank - 1] ?? 'bg-surface3 text-text2')}>{row.rank}</span>
              </td>
              <td className="px-5">
                <span className="flex items-center gap-3">
                  <TeamLogo tag={row.team.tag} size={compact ? 30 : 34} />
                  <span className="text-[15px] font-semibold">{row.team.name}</span>
                </span>
              </td>
              <td className="px-3 text-center text-sm text-text2">{row.played}</td>
              <td className="px-3 text-center text-sm text-text2">{row.wins}</td>
              <td className="px-3 text-center text-sm text-text2">{row.draws}</td>
              <td className="px-3 text-center text-sm text-text2">{row.losses}</td>
              <td className="px-5 text-center text-[17px] font-black text-primary2">{row.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
