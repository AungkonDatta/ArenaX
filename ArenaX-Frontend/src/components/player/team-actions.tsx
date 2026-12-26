'use client';

import { useState, useTransition } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { deleteTeamAction } from '@/lib/actions/player';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { TeamFormModal } from './team-form-modal';

export function TeamActions({ team, locked }: { team: { id: number; name: string; tag: string }; locked: boolean }) {
  const { notify } = useToast();
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex gap-3">
        <Button variant="secondary" icon={<Pencil className="h-4 w-4" />} onClick={() => setEditing(true)}>
          Edit team
        </Button>
        <Button
          variant="danger"
          icon={<Trash2 className="h-4 w-4" />}
          disabled={locked}
          loading={pending}
          onClick={() => {
            if (!window.confirm(`Delete ${team.name}? This cannot be undone.`)) {
              return;
            }
            startTransition(async () => {
              const result = await deleteTeamAction(team.id);
              if (!result.ok) {
                notify('error', 'Could not delete the team', result.message);
                return;
              }
              notify('success', 'Team deleted', team.name);
              window.location.assign(result.redirectTo ?? '/player/dashboard');
            });
          }}
        >
          Delete team
        </Button>
      </div>
      {locked && <p className="text-[11px] font-medium text-muted">Cannot delete while in an ongoing tournament</p>}
      {editing && <TeamFormModal open={editing} onClose={() => setEditing(false)} team={team} />}
    </div>
  );
}
