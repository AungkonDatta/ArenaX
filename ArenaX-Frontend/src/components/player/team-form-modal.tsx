'use client';

import { useState, useTransition } from 'react';
import { createTeamAction, updateTeamAction } from '@/lib/actions/player';
import { fieldErrors, teamSchema } from '@/lib/validation';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';

interface Props {
  open: boolean;
  onClose: () => void;
  team?: { id: number; name: string; tag: string };
}

export function TeamFormModal({ open, onClose, team }: Props) {
  const { notify } = useToast();
  const [values, setValues] = useState({ name: team?.name ?? '', tag: team?.tag ?? '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage('');
    const parsed = teamSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    startTransition(async () => {
      const result = team ? await updateTeamAction(team.id, parsed.data) : await createTeamAction(parsed.data);
      if (!result.ok) {
        setMessage(result.message);
        setErrors(result.fieldErrors ?? {});
        return;
      }
      notify('success', team ? 'Team updated' : 'Team created', result.message);
      onClose();
      if (result.redirectTo) {
        window.location.assign(result.redirectTo);
      }
    });
  }

  return (
    <Modal open={open} onClose={onClose} title={team ? 'Edit team' : 'Create a new team'} subtitle={team ? 'Change the team name or tag.' : 'You become the captain and the first player of the team.'}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <Input label="Team name" name="name" placeholder="Night Owls" value={values.name} error={errors.name} onChange={(event) => setValues({ ...values, name: event.target.value })} />
        <Input
          label="Tag"
          name="tag"
          placeholder="OWL"
          value={values.tag}
          error={errors.tag}
          note="2 to 10 letters or numbers. Saved in capitals."
          onChange={(event) => setValues({ ...values, tag: event.target.value })}
        />
        {message && <Alert>{message}</Alert>}
        <div className="grid grid-cols-[140px_1fr] gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={pending}>
            {team ? 'Save changes' : 'Create team'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
