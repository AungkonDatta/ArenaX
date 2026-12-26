'use client';

import { useState, useTransition } from 'react';
import { Check } from 'lucide-react';
import { saveGameAction } from '@/lib/actions/admin';
import type { Game } from '@/lib/types';
import { fieldErrors, gameSchema } from '@/lib/validation';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/field';
import { useToast } from '@/components/ui/toast';

export function GameForm({ game, onDone }: { game?: Game; onDone?: () => void }) {
  const { notify } = useToast();
  const empty = { name: game?.name ?? '', genre: game?.genre ?? '', teamSize: String(game?.teamSize ?? 5) };
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage('');
    const parsed = gameSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    startTransition(async () => {
      const result = await saveGameAction(game?.id ?? null, values);
      if (result.ok) {
        notify('success', result.message, values.name);
        if (!game) {
          setValues({ name: '', genre: '', teamSize: '5' });
        }
        onDone?.();
      } else {
        setMessage(result.message);
        setErrors(result.fieldErrors ?? {});
      }
    });
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className={game ? 'space-y-4' : 'grid gap-4 md:grid-cols-[1.2fr_1fr_180px_auto] md:items-start'}>
        <Input label="Name" name="name" placeholder="Mobile Legends" value={values.name} error={errors.name} onChange={(event) => setValues({ ...values, name: event.target.value })} />
        <Input label="Genre (optional)" name="genre" placeholder="MOBA" value={values.genre} error={errors.genre} onChange={(event) => setValues({ ...values, genre: event.target.value })} />
        <Select label="Team size (1 to 10)" name="teamSize" value={values.teamSize} error={errors.teamSize} onChange={(event) => setValues({ ...values, teamSize: event.target.value })}>
          {Array.from({ length: 10 }, (_, index) => index + 1).map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </Select>
        <Button type="submit" loading={pending} icon={<Check className="h-4 w-4" />} className={game ? 'w-full' : 'md:mt-[26px]'}>
          {game ? 'Save changes' : 'Save game'}
        </Button>
      </div>
      {message && <Alert>{message}</Alert>}
    </form>
  );
}
