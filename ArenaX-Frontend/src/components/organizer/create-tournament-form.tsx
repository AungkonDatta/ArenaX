'use client';

import { useState, useTransition } from 'react';
import { Check, Grid2x2, Swords } from 'lucide-react';
import { cn } from '@/lib/cn';
import { createTournamentAction } from '@/lib/actions/organizer';
import { toIsoFromLocal } from '@/lib/format';
import type { Game, Tournament } from '@/lib/types';
import { fieldErrors, tournamentSchema } from '@/lib/validation';
import { Alert } from '@/components/ui/alert';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/field';
import { GameIcon } from '@/components/tournament/game-banner';
import { TournamentCard } from '@/components/tournament/tournament-card';

const FLOW = [
  { label: 'Draft', text: 'Saved, not open for registration yet', color: 'bg-amber' },
  { label: 'Open', text: 'Teams can register', color: 'bg-green' },
  { label: 'Live', text: 'Bracket generated, matches running', color: 'bg-pink' },
  { label: 'Completed', text: 'Set when the last match ends', color: 'bg-muted' },
];

export function CreateTournamentForm({ games }: { games: Game[] }) {
  const [values, setValues] = useState({
    title: '',
    gameId: games[0] ? String(games[0].id) : '',
    format: 'SINGLE_ELIMINATION',
    maxTeams: '8',
    prizePool: '',
    registrationDeadline: '',
    startDate: '',
    description: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();

  function set(key: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  const game = games.find((item) => String(item.id) === values.gameId) ?? games[0];

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage('');
    const payload = {
      ...values,
      registrationDeadline: toIsoFromLocal(values.registrationDeadline),
      startDate: toIsoFromLocal(values.startDate),
    };
    const parsed = tournamentSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    startTransition(async () => {
      const result = await createTournamentAction(payload);
      if (result.ok && result.redirectTo) {
        window.location.assign(result.redirectTo);
        return;
      }
      setMessage(result.message);
      setErrors(result.fieldErrors ?? {});
    });
  }

  const preview: Tournament | null = game
    ? {
        id: 0,
        gameId: game.id,
        game,
        organizerId: 0,
        title: values.title || 'Your tournament title',
        description: values.description,
        format: values.format as Tournament['format'],
        maxTeams: Number(values.maxTeams) || 0,
        registrationDeadline: toIsoFromLocal(values.registrationDeadline) || new Date().toISOString(),
        startDate: null,
        prizePool: values.prizePool === '' ? null : Number(values.prizePool) || 0,
        status: 'DRAFT',
        createdAt: new Date().toISOString(),
      }
    : null;

  return (
    <div className="grid gap-8 xl:grid-cols-[1fr_360px] [&>*]:min-w-0">
      <Card className="p-6 sm:p-8">
        <form onSubmit={submit} noValidate className="space-y-8">
          <section className="space-y-5">
            <h2 className="text-base font-extrabold">1. Basics</h2>
            <Input label="Title" name="title" placeholder="Valorant Freshers Cup" value={values.title} error={errors.title} onChange={(event) => set('title', event.target.value)} />
            <div>
              <p className="mb-2 text-[13px] font-semibold text-text2">Game</p>
              {games.length === 0 ? (
                <Alert kind="warning">No game exists yet. Ask an admin to add one.</Alert>
              ) : (
                <div className="grid gap-3 sm:grid-cols-3">
                  {games.map((item) => {
                    const active = String(item.id) === values.gameId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => set('gameId', String(item.id))}
                        className={cn('relative flex items-center gap-3 rounded-xl border bg-bg2 p-3.5 text-left transition', active ? 'border-primary ring-1 ring-primary' : 'border-line hover:border-line2')}
                      >
                        <GameIcon game={item.name} />
                        <span>
                          <span className="block text-sm font-bold">{item.name}</span>
                          <span className="block text-xs text-muted">{item.teamSize} per team</span>
                        </span>
                        {active && <Check className="absolute right-3 top-3 h-4 w-4 text-primary2" />}
                      </button>
                    );
                  })}
                </div>
              )}
              {errors.gameId && <p className="mt-1.5 text-xs font-medium text-red">{errors.gameId}</p>}
            </div>
            <div>
              <p className="mb-2 text-[13px] font-semibold text-text2">Format</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { value: 'SINGLE_ELIMINATION', label: 'Single elimination', text: 'Lose once and you are out', icon: Swords },
                  { value: 'ROUND_ROBIN', label: 'Round robin', text: 'Everyone plays everyone', icon: Grid2x2 },
                ].map((item) => {
                  const active = values.format === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => set('format', item.value)}
                      className={cn('flex items-center gap-3 rounded-xl border bg-bg2 p-4 text-left transition', active ? 'border-primary ring-1 ring-primary' : 'border-line hover:border-line2')}
                    >
                      <item.icon className={cn('h-5 w-5', active ? 'text-primary2' : 'text-muted')} />
                      <span>
                        <span className="block text-sm font-bold">{item.label}</span>
                        <span className="block text-xs text-muted">{item.text}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="space-y-5">
            <h2 className="text-base font-extrabold">2. Schedule and slots</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Max teams" name="maxTeams" type="number" min={2} max={64} value={values.maxTeams} error={errors.maxTeams} note="Between 2 and 64" onChange={(event) => set('maxTeams', event.target.value)} />
              <Input label="Prize pool in BDT (optional)" name="prizePool" type="number" min={0} placeholder="12000" value={values.prizePool} error={errors.prizePool} note="Whole number" onChange={(event) => set('prizePool', event.target.value)} />
              <Input label="Registration deadline" name="registrationDeadline" type="datetime-local" value={values.registrationDeadline} error={errors.registrationDeadline} note="Must be in the future" onChange={(event) => set('registrationDeadline', event.target.value)} />
              <Input label="Start date (optional)" name="startDate" type="datetime-local" value={values.startDate} error={errors.startDate} note="After the deadline" onChange={(event) => set('startDate', event.target.value)} />
            </div>
          </section>

          <section className="space-y-5">
            <h2 className="text-base font-extrabold">3. Details</h2>
            <Textarea
              label="Description (optional)"
              name="description"
              placeholder="Who can join, how matches are played, what the winner gets."
              value={values.description}
              error={errors.description}
              note={`${values.description.length} / 1000`}
              onChange={(event) => set('description', event.target.value)}
            />
          </section>

          {message && <Alert>{message}</Alert>}
          <div className="flex justify-end gap-3">
            <ButtonLink href="/organizer/dashboard" variant="secondary">
              Cancel
            </ButtonLink>
            <Button type="submit" loading={pending} disabled={games.length === 0} icon={<Check className="h-4 w-4" />}>
              Save as draft
            </Button>
          </div>
        </form>
      </Card>

      <aside className="space-y-6">
        <div>
          <p className="mb-3 text-[13px] font-bold uppercase tracking-[0.1em] text-muted">Live preview</p>
          {preview && <TournamentCard tournament={preview} />}
        </div>
        <Card className="p-5">
          <p className="text-[15px] font-extrabold">Status flow</p>
          <ol className="mt-4 space-y-4">
            {FLOW.map((step, index) => (
              <li key={step.label} className="flex items-start gap-3">
                <span className={cn('mt-0.5 h-5 w-5 shrink-0 rounded-full', step.color, index === 0 ? '' : 'opacity-30')} />
                <span>
                  <span className={cn('block text-sm font-bold', index === 0 ? 'text-text' : 'text-text2')}>{step.label}</span>
                  <span className="block text-xs text-muted">{step.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </Card>
        <Alert kind="warning">After saving, press &quot;Open registration&quot; on your dashboard to let teams join.</Alert>
      </aside>
    </div>
  );
}
