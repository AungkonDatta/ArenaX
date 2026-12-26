'use client';

import { useTransition } from 'react';
import { changeRoleAction, deactivateUserAction } from '@/lib/actions/admin';
import type { Role } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

const ROLES: Role[] = ['PLAYER', 'ORGANIZER', 'ADMIN'];
const DOT: Record<Role, string> = { PLAYER: 'bg-cyan', ORGANIZER: 'bg-primary2', ADMIN: 'bg-pink' };

export function RoleSelect({ userId, role, self }: { userId: number; role: Role; self: boolean }) {
  const { notify } = useToast();
  const [pending, startTransition] = useTransition();
  return (
    <span className="relative inline-flex items-center">
      <span className={`pointer-events-none absolute left-3 h-2 w-2 rounded-full ${DOT[role]}`} />
      <select
        aria-label="Role"
        value={role}
        disabled={self || pending}
        onChange={(event) => {
          const next = event.target.value as Role;
          startTransition(async () => {
            const result = await changeRoleAction(userId, next);
            notify(result.ok ? 'success' : 'error', result.ok ? 'Role changed' : 'Could not change role', result.message);
          });
        }}
        className="h-9 w-[150px] rounded-lg border border-line bg-bg2 pl-7 pr-2 text-[13px] font-semibold text-text outline-none focus:border-primary disabled:opacity-60"
      >
        {ROLES.map((item) => (
          <option key={item} value={item}>
            {item.charAt(0) + item.slice(1).toLowerCase()}
          </option>
        ))}
      </select>
    </span>
  );
}

export function DeactivateButton({ userId, name }: { userId: number; name: string }) {
  const { notify } = useToast();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="outline-danger"
      size="sm"
      loading={pending}
      onClick={() => {
        if (!window.confirm(`Deactivate ${name}? They will not be able to log in, and this cannot be undone from the app.`)) {
          return;
        }
        startTransition(async () => {
          const result = await deactivateUserAction(userId);
          notify(result.ok ? 'success' : 'error', result.ok ? 'Account deactivated' : 'Could not deactivate', result.message);
        });
      }}
    >
      Deactivate
    </Button>
  );
}
