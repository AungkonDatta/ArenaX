'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { Lock, Mail } from 'lucide-react';
import { loginAction } from '@/lib/actions/auth';
import { fieldErrors, loginSchema } from '@/lib/validation';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { PasswordInput } from '@/components/ui/password-input';

export function LoginForm({ next }: { next?: string }) {
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage('');
    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    startTransition(async () => {
      const result = await loginAction({ ...parsed.data, next });
      if (result.ok && result.redirectTo) {
        window.location.assign(result.redirectTo);
        return;
      }
      setMessage(result.message);
      setErrors(result.fieldErrors ?? {});
    });
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <div className="mb-3">
        <h1 className="text-4xl font-black tracking-tight">Welcome back</h1>
        <p className="mt-2 text-[15px] text-muted">Log in to manage your teams and tournaments.</p>
      </div>
      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="player1@arenax.local"
        icon={<Mail className="h-[18px] w-[18px]" />}
        value={values.email}
        error={errors.email}
        onChange={(event) => setValues({ ...values, email: event.target.value })}
      />
      <PasswordInput
        label="Password"
        name="password"
        autoComplete="current-password"
        placeholder="Your password"
        icon={<Lock className="h-[18px] w-[18px]" />}
        value={values.password}
        error={errors.password}
        onChange={(event) => setValues({ ...values, password: event.target.value })}
      />
      <Button type="submit" size="lg" loading={pending} className="mt-2 w-full">
        Log in
      </Button>
      {message && <Alert>{message}</Alert>}
      <p className="mt-4 text-sm text-muted">
        New to ArenaX?{' '}
        <Link href="/register" className="font-semibold text-primary2 hover:underline">
          Create a player account
        </Link>
      </p>
      <p className="text-xs text-muted">Organizer and admin accounts are created by an admin.</p>
    </form>
  );
}
