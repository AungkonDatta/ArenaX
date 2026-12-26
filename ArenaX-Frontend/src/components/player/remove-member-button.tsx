'use client';

import { useTransition } from 'react';
import { removeMemberAction } from '@/lib/actions/player';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

export function RemoveMemberButton({ teamId, userId, name }: { teamId: number; userId: number; name: string }) {
  const { notify } = useToast();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="outline-danger"
      size="sm"
      loading={pending}
      onClick={() => {
        if (!window.confirm(`Remove ${name} from the team?`)) {
          return;
        }
        startTransition(async () => {
          const result = await removeMemberAction(teamId, userId);
          notify(result.ok ? 'success' : 'error', result.ok ? 'Player removed' : 'Could not remove', result.message);
        });
      }}
    >
      Remove
    </Button>
  );
}
