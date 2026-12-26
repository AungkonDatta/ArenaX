'use client';

import Link from 'next/link';
import { useTransition } from 'react';
import { Eye, List, Rocket, Swords, Trash2 } from 'lucide-react';
import { deleteTournamentAction, setTournamentStatusAction } from '@/lib/actions/organizer';
import type { TournamentStatus } from '@/lib/types';
import { useToast } from '@/components/ui/toast';

const iconBox = 'flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface2 text-text2 transition hover:border-line2 hover:text-text disabled:opacity-50';

export function TournamentRowActions({ id, title, status }: { id: number; title: string; status: TournamentStatus }) {
  const { notify } = useToast();
  const [pending, startTransition] = useTransition();

  function run(task: () => Promise<{ ok: boolean; message: string }>, success: string) {
    startTransition(async () => {
      const result = await task();
      notify(result.ok ? 'success' : 'error', result.ok ? success : 'Action failed', result.message);
    });
  }

  return (
    <div className="flex items-center gap-2">
      {status === 'DRAFT' && (
        <button
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-50"
          disabled={pending}
          onClick={() => run(() => setTournamentStatusAction(id, 'OPEN'), 'Registration opened')}
        >
          <Rocket className="h-3.5 w-3.5" /> Open registration
        </button>
      )}
      {status === 'OPEN' && (
        <Link href={`/organizer/tournaments/${id}/registrations`} className={iconBox} title="Registrations">
          <List className="h-4 w-4" />
        </Link>
      )}
      {(status === 'ONGOING' || status === 'COMPLETED') && (
        <Link href={`/organizer/tournaments/${id}/matches`} className={iconBox} title="Matches">
          <Swords className="h-4 w-4" />
        </Link>
      )}
      <Link href={`/tournaments/${id}`} className={iconBox} title="View public page">
        <Eye className="h-4 w-4" />
      </Link>
      {(status === 'DRAFT' || status === 'OPEN') && (
        <button
          className={iconBox}
          title="Delete"
          disabled={pending}
          onClick={() => {
            if (window.confirm(`Delete ${title}? Registrations are removed too.`)) {
              run(() => deleteTournamentAction(id), 'Tournament deleted');
            }
          }}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
