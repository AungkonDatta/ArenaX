'use client';

import { useTransition } from 'react';
import { Zap } from 'lucide-react';
import { generateBracketAction } from '@/lib/actions/organizer';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

export function GenerateBracketButton({ tournamentId, disabled, label }: { tournamentId: number; disabled: boolean; label: string }) {
  const { notify } = useToast();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      size="lg"
      icon={<Zap className="h-5 w-5" />}
      disabled={disabled}
      loading={pending}
      onClick={() => {
        if (!window.confirm('Generate the bracket now? Registration closes and the tournament goes live.')) {
          return;
        }
        startTransition(async () => {
          const result = await generateBracketAction(tournamentId);
          if (!result.ok) {
            notify('error', 'Could not generate', result.message);
            return;
          }
          notify('success', 'Bracket generated', 'The tournament is now live');
          window.location.assign(result.redirectTo ?? `/organizer/tournaments/${tournamentId}/matches`);
        });
      }}
    >
      {label}
    </Button>
  );
}
