'use client';

import { useTransition } from 'react';
import { withdrawAction } from '@/lib/actions/player';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

export function WithdrawButton({ registrationId, label }: { registrationId: number; label: string }) {
  const { notify } = useToast();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="outline-danger"
      size="sm"
      loading={pending}
      onClick={() => {
        if (!window.confirm(`Withdraw from ${label}? Your slot will be released.`)) {
          return;
        }
        startTransition(async () => {
          const result = await withdrawAction(registrationId);
          notify(result.ok ? 'success' : 'error', result.ok ? 'Withdrawn' : 'Could not withdraw', result.message);
        });
      }}
    >
      Withdraw
    </Button>
  );
}
