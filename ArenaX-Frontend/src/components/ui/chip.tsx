import Link from 'next/link';
import { cn } from '@/lib/cn';

export function ChipLink({ href, active, children }: { href: string; active?: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex h-9 items-center rounded-full border px-4 text-sm font-semibold transition',
        active ? 'border-primary bg-primary text-white' : 'border-line bg-surface text-text2 hover:border-line2',
      )}
    >
      {children}
    </Link>
  );
}
