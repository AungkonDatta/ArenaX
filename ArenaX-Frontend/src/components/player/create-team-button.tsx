'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TeamFormModal } from './team-form-modal';

export function CreateTeamButton({ card }: { card?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {card ? (
        <button
          onClick={() => setOpen(true)}
          className="flex min-h-[170px] w-full flex-col items-center justify-center rounded-2xl border-[1.5px] border-dashed border-line2 p-6 text-center transition hover:border-primary"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary2">
            <Plus className="h-6 w-6" />
          </span>
          <span className="mt-4 text-[15px] font-bold">Create a new team</span>
          <span className="mt-1 text-xs text-muted">You become the captain</span>
        </button>
      ) : (
        <Button icon={<Plus className="h-5 w-5" />} onClick={() => setOpen(true)}>
          Create team
        </Button>
      )}
      {open && <TeamFormModal open={open} onClose={() => setOpen(false)} />}
    </>
  );
}
