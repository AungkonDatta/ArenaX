'use client';

import { useTransition } from 'react';
import { LogOut } from 'lucide-react';
import { logoutAction } from '@/lib/actions/auth';

export function LogoutButton({ className }: { className?: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await logoutAction();
          window.location.assign(result.redirectTo ?? '/login');
        })
      }
      className={className ?? 'rounded-lg p-2 text-muted hover:bg-surface2 hover:text-text disabled:opacity-50'}
      aria-label="Log out"
      title="Log out"
    >
      <LogOut className="h-5 w-5" />
    </button>
  );
}
