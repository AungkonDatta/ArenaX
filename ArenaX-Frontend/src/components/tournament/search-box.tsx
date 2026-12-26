'use client';

import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

export function SearchBox({ basePath, value, params, placeholder }: { basePath: string; value: string; params: Record<string, string | undefined>; placeholder: string }) {
  const router = useRouter();
  return (
    <form
      className="relative w-full md:w-[420px]"
      onSubmit={(event) => {
        event.preventDefault();
        const search = new FormData(event.currentTarget).get('search')?.toString().trim() ?? '';
        const query = new URLSearchParams();
        for (const [key, item] of Object.entries(params)) {
          if (item && key !== 'search' && key !== 'page') {
            query.set(key, item);
          }
        }
        if (search) {
          query.set('search', search);
        }
        const text = query.toString();
        router.push(text ? `${basePath}?${text}` : basePath);
      }}
    >
      <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
      <input
        key={value}
        name="search"
        defaultValue={value}
        placeholder={placeholder}
        className="h-12 w-full rounded-[10px] border border-line bg-bg2 pl-11 pr-4 text-[15px] text-text placeholder:text-muted outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
      />
    </form>
  );
}
