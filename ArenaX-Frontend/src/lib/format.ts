import type { MatchStatus, RegistrationStatus, Role, TournamentFormat, TournamentStatus } from './types';

const TIME_ZONE = process.env.NEXT_PUBLIC_TIMEZONE ?? 'Asia/Dhaka';

export function formatDate(value: string | null | undefined) {
  if (!value) {
    return 'Not set';
  }
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: TIME_ZONE }).format(new Date(value));
}

export function formatShortDate(value: string | null | undefined) {
  if (!value) {
    return 'Not set';
  }
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', timeZone: TIME_ZONE }).format(new Date(value));
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) {
    return 'Not scheduled';
  }
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: TIME_ZONE,
  }).format(new Date(value));
}

export function formatFullDateTime(value: string | null | undefined) {
  if (!value) {
    return 'Not set';
  }
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: TIME_ZONE,
  }).format(new Date(value));
}

export function formatPrize(value: number | null | undefined) {
  if (value === null || value === undefined) {
    return 'No prize';
  }
  return `BDT ${value.toLocaleString('en-US')}`;
}

export function formatLabel(format: TournamentFormat) {
  return format === 'SINGLE_ELIMINATION' ? 'Single elimination' : 'Round robin';
}

export function teamSizeLabel(size: number) {
  return `${size} player${size === 1 ? '' : 's'}`;
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function gameShort(name: string) {
  const known: Record<string, string> = { Valorant: 'VAL', 'PUBG Mobile': 'PUBG', eFootball: 'eFB' };
  if (known[name]) {
    return known[name];
  }
  const letters = name.replace(/[^A-Za-z0-9 ]/g, '').split(' ').filter(Boolean).map((part) => part[0]).join('');
  return (letters.length > 1 ? letters : name.slice(0, 3)).toUpperCase();
}

export function gameGradient(name: string) {
  const known: Record<string, [string, string]> = {
    Valorant: ['#FF4655', '#5B1023'],
    'PUBG Mobile': ['#F59E0B', '#5A2E04'],
    eFootball: ['#22D3EE', '#1E2A8A'],
  };
  if (known[name]) {
    return known[name];
  }
  const palette: [string, string][] = [
    ['#7C5CFF', '#2A1B7A'],
    ['#22C55E', '#0B3D23'],
    ['#FF3D81', '#4A0E2A'],
  ];
  const index = name.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0) % palette.length;
  return palette[index];
}

export const TOURNAMENT_STATUS: Record<TournamentStatus, { label: string; tone: Tone }> = {
  DRAFT: { label: 'Draft', tone: 'amber' },
  OPEN: { label: 'Open', tone: 'green' },
  ONGOING: { label: 'Live', tone: 'pink' },
  COMPLETED: { label: 'Completed', tone: 'muted' },
};

export const REGISTRATION_STATUS: Record<RegistrationStatus, { label: string; tone: Tone }> = {
  PENDING: { label: 'Pending', tone: 'amber' },
  APPROVED: { label: 'Approved', tone: 'green' },
  REJECTED: { label: 'Rejected', tone: 'red' },
};

export const MATCH_STATUS: Record<MatchStatus, { label: string; tone: Tone }> = {
  PENDING: { label: 'Pending', tone: 'muted' },
  SCHEDULED: { label: 'Scheduled', tone: 'cyan' },
  COMPLETED: { label: 'Completed', tone: 'muted' },
};

export const ROLE_LABEL: Record<Role, { label: string; tone: Tone }> = {
  PLAYER: { label: 'Player', tone: 'cyan' },
  ORGANIZER: { label: 'Organizer', tone: 'primary' },
  ADMIN: { label: 'Admin', tone: 'pink' },
};

export type Tone = 'green' | 'pink' | 'amber' | 'red' | 'cyan' | 'muted' | 'primary';

export function roundName(round: number, totalRounds: number) {
  const fromEnd = totalRounds - round;
  if (fromEnd === 0) {
    return 'Final';
  }
  if (fromEnd === 1) {
    return 'Semi-finals';
  }
  if (fromEnd === 2) {
    return 'Quarter-finals';
  }
  return `Round of ${2 ** (fromEnd + 1)}`;
}

export function toIsoFromLocal(value: string) {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}
