'use client';

import { useState, useTransition } from 'react';
import { CalendarClock, Lock, Minus, Plus, Zap } from 'lucide-react';
import { scheduleMatchAction, submitResultAction } from '@/lib/actions/organizer';
import { toIsoFromLocal } from '@/lib/format';
import type { Match } from '@/lib/types';
import { Alert } from '@/components/ui/alert';
import { TeamLogo } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';

function toLocalInput(value: string | null) {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export function MatchActions({ match, label, tournamentTitle, singleElimination }: { match: Match; label: string; tournamentTitle: string; singleElimination: boolean }) {
  const { notify } = useToast();
  const [modal, setModal] = useState<'schedule' | 'result' | null>(null);
  const [when, setWhen] = useState(toLocalInput(match.scheduledAt));
  const [scores, setScores] = useState({ scoreA: 0, scoreB: 0 });
  const [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();
  const ready = Boolean(match.teamAId && match.teamBId);
  const draw = singleElimination && scores.scoreA === scores.scoreB;

  if (match.status === 'COMPLETED') {
    return (
      <span className="flex items-center gap-2 text-[13px] text-muted">
        <Lock className="h-4 w-4" /> Result saved
      </span>
    );
  }

  function schedule() {
    setMessage('');
    const iso = toIsoFromLocal(when);
    if (!iso) {
      setMessage('Choose a date and time');
      return;
    }
    startTransition(async () => {
      const result = await scheduleMatchAction(match.id, iso);
      if (result.ok) {
        notify('success', 'Match scheduled', result.message);
        setModal(null);
      } else {
        setMessage(result.message);
      }
    });
  }

  function save() {
    setMessage('');
    if (draw) {
      return;
    }
    startTransition(async () => {
      const result = await submitResultAction(match.id, { scoreA: String(scores.scoreA), scoreB: String(scores.scoreB) });
      if (result.ok) {
        notify('success', 'Result saved', 'The bracket and standings are updated');
        setModal(null);
      } else {
        setMessage(result.message);
      }
    });
  }

  const sides = [
    { team: match.teamA, key: 'scoreA' as const },
    { team: match.teamB, key: 'scoreB' as const },
  ];

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Button variant="outline-cyan" size="sm" icon={<CalendarClock className="h-4 w-4" />} onClick={() => { setMessage(''); setModal('schedule'); }}>
        {match.scheduledAt ? 'Reschedule' : 'Schedule'}
      </Button>
      <Button size="sm" disabled={!ready} title={ready ? undefined : 'Both teams must be known'} onClick={() => { setMessage(''); setScores({ scoreA: 0, scoreB: 0 }); setModal('result'); }}>
        Enter result
      </Button>

      <Modal open={modal === 'schedule'} onClose={() => setModal(null)} title={`Schedule · ${label}`} subtitle={`${match.teamA?.name ?? 'TBD'} vs ${match.teamB?.name ?? 'TBD'}`}>
        <div className="space-y-5">
          <Input label="Date and time" name="scheduledAt" type="datetime-local" value={when} onChange={(event) => setWhen(event.target.value)} note="Both captains get an email" />
          {message && <Alert>{message}</Alert>}
          <div className="grid grid-cols-[140px_1fr] gap-3">
            <Button variant="secondary" onClick={() => setModal(null)}>
              Cancel
            </Button>
            <Button loading={pending} onClick={schedule}>
              Save schedule
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={modal === 'result'} onClose={() => setModal(null)} title={`Enter result · ${label}`} subtitle={tournamentTitle}>
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            {sides.map((side) => (
              <div key={side.key} className="flex flex-col items-center rounded-2xl border border-line bg-bg2 p-5">
                <TeamLogo tag={side.team?.tag ?? 'TBD'} size={48} />
                <p className="mt-3 truncate text-[15px] font-bold">{side.team?.name}</p>
                <div className="mt-4 flex items-center gap-2">
                  <button type="button" aria-label="Decrease" className="rounded-lg p-1.5 text-muted hover:bg-surface2" onClick={() => setScores((current) => ({ ...current, [side.key]: Math.max(0, current[side.key] - 1) }))}>
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    aria-label={`${side.team?.name} score`}
                    type="number"
                    min={0}
                    max={999}
                    value={scores[side.key]}
                    onChange={(event) => setScores((current) => ({ ...current, [side.key]: Math.max(0, Math.min(999, Number(event.target.value) || 0)) }))}
                    className={`h-[60px] w-[84px] rounded-xl border-[1.5px] bg-surface2 text-center text-3xl font-black outline-none ${draw ? 'border-red' : 'border-line2 focus:border-primary'}`}
                  />
                  <button type="button" aria-label="Increase" className="rounded-lg p-1.5 text-muted hover:bg-surface2" onClick={() => setScores((current) => ({ ...current, [side.key]: Math.min(999, current[side.key] + 1) }))}>
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          {draw && (
            <Alert>
              <p className="font-bold">Draws are not allowed in single elimination</p>
              <p className="text-[#FCA5A5]">Change a score so one team wins.</p>
            </Alert>
          )}
          {message && <Alert>{message}</Alert>}
          <p className="flex items-start gap-2 text-[13px] text-text2">
            <Zap className="mt-0.5 h-4 w-4 shrink-0 text-cyan" />
            Saving marks the match Completed{singleElimination ? ' and moves the winner to the next round' : ' and updates the standings'}. A result cannot be edited after saving.
          </p>
          <div className="grid grid-cols-[140px_1fr] gap-3">
            <Button variant="secondary" onClick={() => setModal(null)}>
              Cancel
            </Button>
            <Button loading={pending} disabled={draw} onClick={save}>
              Save result
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
