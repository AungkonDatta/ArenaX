import { cn } from '@/lib/cn';
import { MATCH_STATUS, REGISTRATION_STATUS, ROLE_LABEL, TOURNAMENT_STATUS, type Tone } from '@/lib/format';
import type { MatchStatus, RegistrationStatus, Role, TournamentStatus } from '@/lib/types';

const tones: Record<Tone, { text: string; bg: string; border: string; dot: string }> = {
  green: { text: 'text-green', bg: 'bg-green/15', border: 'border-green/40', dot: 'bg-green' },
  pink: { text: 'text-pink', bg: 'bg-pink/15', border: 'border-pink/40', dot: 'bg-pink' },
  amber: { text: 'text-amber', bg: 'bg-amber/15', border: 'border-amber/40', dot: 'bg-amber' },
  red: { text: 'text-red', bg: 'bg-red/15', border: 'border-red/40', dot: 'bg-red' },
  cyan: { text: 'text-cyan', bg: 'bg-cyan/15', border: 'border-cyan/40', dot: 'bg-cyan' },
  muted: { text: 'text-muted', bg: 'bg-muted/15', border: 'border-muted/40', dot: 'bg-muted' },
  primary: { text: 'text-primary2', bg: 'bg-primary/15', border: 'border-primary/40', dot: 'bg-primary2' },
};

interface BadgeProps {
  tone: Tone;
  children: React.ReactNode;
  dot?: boolean;
  solid?: boolean;
  className?: string;
}

export function Badge({ tone, children, dot = true, solid, className }: BadgeProps) {
  const t = tones[tone];
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold',
        t.text,
        t.border,
        solid ? 'bg-bg/80 backdrop-blur' : t.bg,
        className,
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', t.dot)} />}
      {children}
    </span>
  );
}

export function TournamentStatusBadge({ status, solid }: { status: TournamentStatus; solid?: boolean }) {
  const item = TOURNAMENT_STATUS[status];
  return <Badge tone={item.tone} solid={solid}>{item.label}</Badge>;
}

export function RegistrationStatusBadge({ status }: { status: RegistrationStatus }) {
  const item = REGISTRATION_STATUS[status];
  return <Badge tone={item.tone}>{item.label}</Badge>;
}

export function MatchStatusBadge({ status, solid }: { status: MatchStatus; solid?: boolean }) {
  const item = MATCH_STATUS[status];
  return <Badge tone={item.tone} solid={solid}>{item.label}</Badge>;
}

export function RoleBadge({ role, children }: { role: Role; children?: React.ReactNode }) {
  const item = ROLE_LABEL[role];
  return <Badge tone={item.tone}>{children ?? item.label}</Badge>;
}
