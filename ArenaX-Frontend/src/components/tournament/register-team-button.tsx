'use client';

import { useState, useTransition } from 'react';
import { Check, Flag, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { registerTeamAction } from '@/lib/actions/player';
import type { TeamSummary } from '@/lib/types';
import { Alert } from '@/components/ui/alert';
import { TeamLogo } from '@/components/ui/avatar';
import { Button, ButtonLink } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';

interface Props {
  tournamentId: number;
  tournamentTitle: string;
  gameName: string;
  teamSize: number;
  deadline: string;
  isOpen: boolean;
  teams: TeamSummary[];
}

export function RegisterTeamButton({ tournamentId, tournamentTitle, gameName, teamSize, deadline, isOpen, teams }: Props) {
  const { notify } = useToast();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<number | null>(teams.find((team) => team.memberCount === teamSize)?.id ?? teams[0]?.id ?? null);
  const [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();

  const team = teams.find((item) => item.id === selected);
  const deadlineOk = new Date(deadline).getTime() > Date.now();
  const rosterOk = team ? team.memberCount === teamSize : false;
  const checks = [
    { ok: Boolean(team), text: team ? `You are the captain of ${team.name}` : 'Choose a team you captain' },
    { ok: rosterOk, text: team ? `Roster has ${team.memberCount} / ${teamSize} players for ${gameName}` : `${gameName} needs exactly ${teamSize} players` },
    { ok: deadlineOk, text: deadlineOk ? 'The registration deadline has not passed' : 'The registration deadline has passed' },
    { ok: isOpen, text: isOpen ? 'Tournament is open for registration' : 'Tournament is not open for registration' },
  ];
  const blocked = teams.filter((item) => item.memberCount !== teamSize);
  const canSubmit = checks.every((check) => check.ok);

  function confirm() {
    if (!team) {
      return;
    }
    setMessage('');
    startTransition(async () => {
      const result = await registerTeamAction(tournamentId, team.id);
      if (result.ok) {
        setOpen(false);
        notify('success', 'Registration sent', `${team.name} is waiting for approval`);
      } else {
        setMessage(result.message);
      }
    });
  }

  return (
    <>
      <Button size="lg" className="w-full" icon={<Flag className="h-5 w-5" />} onClick={() => setOpen(true)}>
        Register your team
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title={`Register for ${tournamentTitle}`} subtitle="Choose a team you captain.">
        {teams.length === 0 ? (
          <div className="space-y-4">
            <Alert kind="info">You are not the captain of any team yet. Create a team from your dashboard first.</Alert>
            <ButtonLink href="/player/dashboard" className="w-full">
              Go to dashboard
            </ButtonLink>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="space-y-3">
              {teams.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item.id)}
                  className={cn('flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition', item.id === selected ? 'border-primary bg-primary/10' : 'border-line bg-bg2 hover:border-line2')}
                >
                  <TeamLogo tag={item.tag} size={36} />
                  <span className="flex-1">
                    <span className="block text-[15px] font-bold">{item.name}</span>
                    <span className="block text-xs text-muted">
                      {item.memberCount} player{item.memberCount === 1 ? '' : 's'}
                    </span>
                  </span>
                  <span className={cn('flex h-5 w-5 items-center justify-center rounded-full border-2', item.id === selected ? 'border-primary' : 'border-line2')}>
                    {item.id === selected && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
                  </span>
                </button>
              ))}
            </div>
            <div>
              <p className="mb-3 text-[13px] font-bold text-text2">Checks before registering</p>
              <ul className="space-y-2.5">
                {checks.map((check) => (
                  <li key={check.text} className="flex items-center gap-3 text-sm text-text2">
                    <span className={cn('flex h-5 w-5 items-center justify-center rounded-full', check.ok ? 'bg-green/20 text-green' : 'bg-red/20 text-red')}>
                      {check.ok ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                    </span>
                    {check.text}
                  </li>
                ))}
                <li className="flex items-center gap-3 text-sm text-muted">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan/15 text-cyan">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  Free slot and player clash are checked on confirm
                </li>
              </ul>
            </div>
            {blocked.length > 0 && (
              <Alert kind="warning">
                {blocked.map((item) => item.name).join(', ')} cannot register: {gameName} needs exactly {teamSize} player{teamSize === 1 ? '' : 's'}.
              </Alert>
            )}
            {message && <Alert>{message}</Alert>}
            <div className="grid grid-cols-[150px_1fr] gap-3">
              <Button variant="secondary" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={confirm} loading={pending} disabled={!canSubmit}>
                Confirm registration
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
