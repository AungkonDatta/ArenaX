'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';

const links = [
  { href: '/', label: 'Home' },
  { href: '/tournaments', label: 'Tournaments' },
  { href: '/matches', label: 'Matches' },
];

export function NavLinks({ mobile }: { mobile?: boolean }) {
  const pathname = usePathname();
  return (
    <nav className={cn(mobile ? 'flex gap-6 overflow-x-auto px-4 pb-3 sm:px-6 md:hidden' : 'ml-6 hidden items-center gap-10 md:flex')}>
      {links.map((link) => {
        const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'relative py-2 text-[15px] transition',
              active ? 'font-semibold text-text after:absolute after:-bottom-[3px] after:left-0 after:h-[3px] after:w-full after:rounded-full after:bg-primary' : 'font-medium text-text2 hover:text-text',
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
