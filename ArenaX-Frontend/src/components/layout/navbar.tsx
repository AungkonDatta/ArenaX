import Link from 'next/link';
import { Bell } from 'lucide-react';
import { getSession } from '@/lib/session';
import { HOME_BY_ROLE } from '@/lib/session-config';
import { Avatar } from '@/components/ui/avatar';
import { RoleBadge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Logo } from './logo';
import { NavLinks } from './nav-links';
import { NavSearch } from './nav-search';

export async function Navbar() {
  const session = await getSession();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center gap-6 px-4 sm:px-6 lg:px-12">
        <Logo />
        <NavLinks />
        <div className="ml-auto flex items-center gap-3">
          <NavSearch />
          {session ? (
            <Link href={HOME_BY_ROLE[session.role]} className="flex items-center gap-3 rounded-full py-1 pl-1 pr-2 hover:bg-surface">
              <Bell className="hidden h-5 w-5 text-text2 sm:block" />
              <Avatar name={session.name} seed={session.id} size={40} />
              <span className="hidden flex-col items-start gap-0.5 md:flex">
                <span className="text-sm font-semibold">{session.name}</span>
                <RoleBadge role={session.role} />
              </span>
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <ButtonLink href="/login" variant="ghost" size="sm" className="h-10 px-4">
                Log in
              </ButtonLink>
              <ButtonLink href="/register" size="sm" className="h-10 px-4">
                Sign up
              </ButtonLink>
            </div>
          )}
        </div>
      </div>
      <NavLinks mobile />
    </header>
  );
}
