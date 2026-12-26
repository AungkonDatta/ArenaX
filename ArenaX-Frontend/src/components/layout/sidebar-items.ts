import type { Role } from '@/lib/types';

export type IconName = 'home' | 'trophy' | 'swords' | 'user' | 'plus' | 'list' | 'users' | 'gamepad' | 'logs';

export interface SidebarItem {
  href: string;
  label: string;
  icon: IconName;
  match: string;
}

export const SIDEBAR_ITEMS: Record<Role, SidebarItem[]> = {
  PLAYER: [
    { href: '/player/dashboard', label: 'Dashboard', icon: 'home', match: '/player' },
    { href: '/tournaments', label: 'Tournaments', icon: 'trophy', match: '/tournaments' },
    { href: '/matches', label: 'Matches', icon: 'swords', match: '/matches' },
    { href: '/profile', label: 'Profile', icon: 'user', match: '/profile' },
  ],
  ORGANIZER: [
    { href: '/organizer/dashboard', label: 'Dashboard', icon: 'home', match: '/organizer/dashboard' },
    { href: '/organizer/tournaments/new', label: 'Create tournament', icon: 'plus', match: '/organizer/tournaments/new' },
    { href: '/organizer/registrations', label: 'Registrations', icon: 'list', match: 'registrations' },
    { href: '/organizer/matches', label: 'Matches', icon: 'swords', match: 'matches' },
    { href: '/profile', label: 'Profile', icon: 'user', match: '/profile' },
  ],
  ADMIN: [
    { href: '/admin/users', label: 'Users', icon: 'users', match: '/admin/users' },
    { href: '/admin/games', label: 'Games', icon: 'gamepad', match: '/admin/games' },
    { href: '/admin/audit-logs', label: 'Audit logs', icon: 'logs', match: '/admin/audit-logs' },
    { href: '/profile', label: 'Profile', icon: 'user', match: '/profile' },
  ],
};

export const PANEL_LABEL: Record<Role, string> = {
  PLAYER: 'Player panel',
  ORGANIZER: 'Organizer panel',
  ADMIN: 'Admin panel',
};
