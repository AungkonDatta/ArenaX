'use client';

import { useTransition } from 'react';
import { reviewRegistrationAction } from '@/lib/actions/organizer';
import type { RegistrationStatus } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

export function RegistrationActions({ id, status, seed, maxSeed, editable }: { id: number; status: RegistrationStatus; seed: number | null; maxSeed: number; editable: boolean }) {
  const { notify } = useToast();
  const [pending, startTransition] = useTransition();

  function review(next: 'APPROVED' | 'REJECTED', nextSeed?: number | null) {
    startTransition(async () => {
      const result = await reviewRegistrationAction(id, next, nextSeed);
      notify(result.ok ? 'success' : 'error', result.ok ? result.message : 'Could not update', result.ok ? undefined : result.message);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {status === 'APPROVED' && (
        <select
          aria-label="Seed"
          disabled={!editable || pending}
          value={seed ?? ''}
          onChange={(event) => review('APPROVED', event.target.value ? Number(event.target.value) : null)}
          className="h-8 w-[84px] rounded-lg border border-line bg-bg2 px-2 text-[13px] font-semibold text-text outline-none focus:border-primary disabled:opacity-60"
        >
          <option value="">Seed</option>
          {Array.from({ length: maxSeed }, (_, index) => index + 1).map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      )}
      {editable && status !== 'APPROVED' && (
        <Button variant="outline-success" size="sm" loading={pending} onClick={() => review('APPROVED')}>
          Approve
        </Button>
      )}
      {editable && status !== 'REJECTED' && (
        <Button variant="outline-danger" size="sm" disabled={pending} onClick={() => review('REJECTED')}>
          Reject
        </Button>
      )}
    </div>
  );
}
