'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { Lock, Mail, User } from 'lucide-react';
import { registerAction } from '@/lib/actions/auth';
import { fieldErrors, registerSchema } from '@/lib/validation';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { PasswordInput } from '@/components/ui/password-input';

const empty = { name: '', email: '', password: '', studentId: '', inGameName: '' };

export function RegisterForm() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();

  function set(key: keyof typeof empty, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage('');
    const parsed = registerSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    startTransition(async () => {
      const result = await registerAction(parsed.data);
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
      <div className="mb-2">
        <h1 className="text-4xl font-black tracking-tight">Create your account</h1>
        <p className="mt-2 text-[15px] text-muted">Every new account is a Player account.</p>
      </div>
      <Input label="Full name" name="name" autoComplete="name" placeholder="Ahsan Habib" icon={<User className="h-[18px] w-[18px]" />} value={values.name} error={errors.name} onChange={(event) => set('name', event.target.value)} />
      <Input label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" icon={<Mail className="h-[18px] w-[18px]" />} value={values.email} error={errors.email} onChange={(event) => set('email', event.target.value)} />
      <PasswordInput
        label="Password"
        name="password"
        autoComplete="new-password"
        placeholder="At least 6 characters"
        icon={<Lock className="h-[18px] w-[18px]" />}
        value={values.password}
        error={errors.password}
        note="At least 6 characters"
        onChange={(event) => set('password', event.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Student ID (optional)" name="studentId" placeholder="23-51870-2" value={values.studentId} error={errors.studentId} note="Format 23-51870-2" onChange={(event) => set('studentId', event.target.value)} />
        <Input label="In-game name (optional)" name="inGameName" placeholder="AceOne" value={values.inGameName} error={errors.inGameName} onChange={(event) => set('inGameName', event.target.value)} />
      </div>
      <Button type="submit" size="lg" loading={pending} className="mt-2 w-full">
        Create account
      </Button>
      {message && <Alert>{message}</Alert>}
      <p className="mt-2 text-sm text-muted">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-primary2 hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
