'use client';

import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

export function NavSearch() {
  const router = useRouter();
  return (
    <form
      className="relative hidden lg:block"
      onSubmit={(event) => {
        event.preventDefault();
        const value = new FormData(event.currentTarget).get('search')?.toString().trim() ?? '';
        router.push(value ? `/tournaments?search=${encodeURIComponent(value)}` : '/tournaments');
      }}
    >
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
      <input
        name="search"
        placeholder="Search tournaments"
        className="h-10 w-60 rounded-full border border-line bg-surface pl-10 pr-4 text-sm text-text placeholder:text-muted outline-none focus:border-primary"
      />
    </form>
  );
}
