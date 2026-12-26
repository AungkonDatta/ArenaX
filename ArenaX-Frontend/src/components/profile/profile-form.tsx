'use client';

import { useState, useTransition } from 'react';
import { Mail, User } from 'lucide-react';
import { updateProfileAction } from '@/lib/actions/auth';
import type { User as UserType } from '@/lib/types';
import { fieldErrors, profileSchema } from '@/lib/validation';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { useToast } from '@/components/ui/toast';

export function ProfileForm({ user }: { user: UserType }) {
  const { notify } = useToast();
  const [values, setValues] = useState({ name: user.name, studentId: user.studentId ?? '', inGameName: user.inGameName ?? '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage('');
    const parsed = profileSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    startTransition(async () => {
      const result = await updateProfileAction(parsed.data);
      if (result.ok) {
        notify('success', 'Profile saved', 'Your details are up to date');
      } else {
        setMessage(result.message);
        setErrors(result.fieldErrors ?? {});
      }
    });
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <h2 className="text-lg font-extrabold">Personal details</h2>
      <Input label="Full name" name="name" icon={<User className="h-[18px] w-[18px]" />} value={values.name} error={errors.name} onChange={(event) => setValues({ ...values, name: event.target.value })} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Student ID" name="studentId" placeholder="23-51870-2" value={values.studentId} error={errors.studentId} note="Format 23-51870-2" onChange={(event) => setValues({ ...values, studentId: event.target.value })} />
        <Input label="In-game name" name="inGameName" placeholder="AceOne" value={values.inGameName} error={errors.inGameName} onChange={(event) => setValues({ ...values, inGameName: event.target.value })} />
      </div>
      <Input label="Email (cannot be changed)" name="email" icon={<Mail className="h-[18px] w-[18px]" />} value={user.email} disabled readOnly className="opacity-70" />
      {message && <Alert>{message}</Alert>}
      <div className="flex justify-end">
        <Button type="submit" loading={pending}>
          Save changes
        </Button>
      </div>
    </form>
  );
}
