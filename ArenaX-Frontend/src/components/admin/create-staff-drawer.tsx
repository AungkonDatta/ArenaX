'use client';

import { useState, useTransition } from 'react';
import { Lock, Mail, Plus, User } from 'lucide-react';
import { cn } from '@/lib/cn';
import { createStaffAction } from '@/lib/actions/admin';
import { fieldErrors, staffSchema } from '@/lib/validation';
import { Alert } from '@/components/ui/alert';
import { RoleBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { PasswordInput } from '@/components/ui/password-input';
import { Drawer } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';

const empty = { name: '', email: '', password: '', role: 'ORGANIZER' };

export function CreateStaffButton() {
  const { notify } = useToast();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();

  function close() {
    setOpen(false);
    setValues(empty);
    setErrors({});
    setMessage('');
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage('');
    const parsed = staffSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    startTransition(async () => {
      const result = await createStaffAction(values);
      if (result.ok) {
        notify('success', 'Staff account created', result.message);
        close();
      } else {
        setMessage(result.message);
        setErrors(result.fieldErrors ?? {});
      }
    });
  }

  return (
    <>
      <Button icon={<Plus className="h-5 w-5" />} onClick={() => setOpen(true)}>
        Create staff account
      </Button>
      <Drawer open={open} onClose={close} title="Create staff account" subtitle="Make an Organizer or another Admin.">
        <form onSubmit={submit} noValidate className="flex h-full flex-col gap-5">
          <Input label="Full name" name="name" icon={<User className="h-[18px] w-[18px]" />} placeholder="Gaming Club AIUB" value={values.name} error={errors.name} onChange={(event) => setValues({ ...values, name: event.target.value })} />
          <Input label="Email" name="email" type="email" icon={<Mail className="h-[18px] w-[18px]" />} placeholder="club@arenax.local" value={values.email} error={errors.email} onChange={(event) => setValues({ ...values, email: event.target.value })} />
          <PasswordInput
            label="Temporary password"
            name="password"
            icon={<Lock className="h-[18px] w-[18px]" />}
            value={values.password}
            error={errors.password}
            note="At least 6 characters. Share it privately."
            onChange={(event) => setValues({ ...values, password: event.target.value })}
          />
          <div>
            <p className="mb-2 text-[13px] font-semibold text-text2">Role</p>
            <div className="space-y-3">
              {[
                { value: 'ORGANIZER', text: 'Creates and runs tournaments' },
                { value: 'ADMIN', text: 'Full access to users, games and logs' },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setValues({ ...values, role: item.value })}
                  className={cn('flex w-full items-center justify-between rounded-xl border bg-bg2 px-4 py-3 text-left', values.role === item.value ? 'border-primary ring-1 ring-primary' : 'border-line')}
                >
                  <span className="space-y-1.5">
                    <RoleBadge role={item.value as 'ORGANIZER' | 'ADMIN'} />
                    <span className="block text-xs text-muted">{item.text}</span>
                  </span>
                  <span className={cn('flex h-5 w-5 items-center justify-center rounded-full border-2', values.role === item.value ? 'border-primary' : 'border-line2')}>
                    {values.role === item.value && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
                  </span>
                </button>
              ))}
            </div>
          </div>
          {message && <Alert>{message}</Alert>}
          <div className="mt-auto grid grid-cols-[130px_1fr] gap-3 border-t border-line pt-6">
            <Button type="button" variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" loading={pending}>
              Create account
            </Button>
          </div>
        </form>
      </Drawer>
    </>
  );
}
