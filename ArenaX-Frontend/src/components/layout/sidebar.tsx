'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Gamepad2, Home, List, Plus, ScrollText, Swords, Trophy, User, Users } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { SessionUser } from '@/lib/types';
import { Avatar } from '@/components/ui/avatar';
import { RoleBadge } from '@/components/ui/badge';
import { Logo } from './logo';
import { LogoutButton } from './logout-button';
import { PANEL_LABEL, SIDEBAR_ITEMS, type IconName, type SidebarItem } from './sidebar-items';

const ICONS: Record<IconName, React.ComponentType<{ className?: string }>> = {
  home: Home,
  trophy: Trophy,
  swords: Swords,
  user: User,
  plus: Plus,
  list: List,
  users: Users,
  gamepad: Gamepad2,
  logs: ScrollText,
};

function isActive(pathname: string, item: SidebarItem) {
  if (item.match.startsWith('/')) {
    return pathname.startsWith(item.match);
  }
  return pathname.startsWith('/organizer') && pathname.includes(item.match);
}

export function Sidebar({ user }: { user: SessionUser }) {
  const pathname = usePathname();
  const items = SIDEBAR_ITEMS[user.role];
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col border-r border-line bg-bg2 lg:flex">
      <div className="px-7 pt-6">
        <Logo href="/" />
        <div className="mt-4">
          <RoleBadge role={user.role}>{PANEL_LABEL[user.role]}</RoleBadge>
        </div>
      </div>
      <nav className="mt-8 flex flex-col gap-2 px-4">
        {items.map((item) => {
          const Icon = ICONS[item.icon];
          const active = isActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative flex h-11 items-center gap-3 rounded-[10px] px-4 text-[15px] transition',
                active ? 'bg-primary/15 font-semibold text-text before:absolute before:left-0 before:top-0 before:h-full before:w-[3px] before:rounded-full before:bg-primary' : 'font-medium text-text2 hover:bg-surface',
              )}
            >
              <Icon className={cn('h-5 w-5', active ? 'text-primary2' : 'text-muted')} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto p-4">
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
          <Avatar name={user.name} seed={user.id} size={40} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
          <LogoutButton />
        </div>
      </div>
    </aside>
  );
}

export function MobileTabBar({ user }: { user: SessionUser }) {
  const pathname = usePathname();
  const items = SIDEBAR_ITEMS[user.role];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-bg2 pb-[env(safe-area-inset-bottom)] lg:hidden">
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        const active = isActive(pathname, item);
        return (
          <Link key={item.href} href={item.href} className="flex flex-1 flex-col items-center gap-1 py-2.5">
            <span className={cn('flex h-8 w-14 items-center justify-center rounded-full', active && 'bg-primary/20')}>
              <Icon className={cn('h-5 w-5', active ? 'text-primary2' : 'text-muted')} />
            </span>
            <span className={cn('text-[10px]', active ? 'font-semibold text-text' : 'font-medium text-muted')}>{item.label.replace('Create tournament', 'Create')}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileTopBar({ user }: { user: SessionUser }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-bg/90 px-4 backdrop-blur lg:hidden">
      <Logo href="/" />
      <div className="flex items-center gap-2">
        <Avatar name={user.name} seed={user.id} size={36} />
        <LogoutButton className="rounded-lg p-2 text-muted hover:bg-surface hover:text-text disabled:opacity-50" />
      </div>
    </header>
  );
}
