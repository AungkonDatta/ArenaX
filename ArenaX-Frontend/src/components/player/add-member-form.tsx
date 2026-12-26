'use client';

import { useState, useTransition } from 'react';
import { Plus, User } from 'lucide-react';
import { addMemberAction } from '@/lib/actions/player';
import { fieldErrors, memberSchema } from '@/lib/validation';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/field';
import { useToast } from '@/components/ui/toast';

export function AddMemberForm({ teamId }: { teamId: number }) {
  const { notify } = useToast();
  const [values, setValues] = useState({ userId: '', inGameRole: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage('');
    const parsed = memberSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    startTransition(async () => {
      const result = await addMemberAction(teamId, values);
      if (result.ok) {
        setValues({ userId: '', inGameRole: '' });
        notify('success', 'Player added', result.message);
      } else {
        setMessage(result.message);
        setErrors(result.fieldErrors ?? {});
      }
    });
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-extrabold">Add a player</h3>
      <p className="mt-1 text-[13px] leading-5 text-muted">Ask your teammate for the Player ID shown on their Profile page.</p>
      <form onSubmit={submit} noValidate className="mt-5 space-y-4">
        <Input label="Player ID" name="userId" inputMode="numeric" placeholder="e.g. 7" icon={<User className="h-[18px] w-[18px]" />} value={values.userId} error={errors.userId} onChange={(event) => setValues({ ...values, userId: event.target.value })} />
        <Input label="In-game role (optional)" name="inGameRole" placeholder="e.g. Duelist" value={values.inGameRole} error={errors.inGameRole} onChange={(event) => setValues({ ...values, inGameRole: event.target.value })} />
        {message && <Alert>{message}</Alert>}
        <Button type="submit" className="w-full" loading={pending} icon={<Plus className="h-4 w-4" />}>
          Add to roster
        </Button>
      </form>
    </Card>
  );
}
