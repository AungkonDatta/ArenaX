'use client';

import { useRouter } from 'next/navigation';

interface Option {
  id: number;
  title: string;
}

export function TournamentSelect({ options, value, basePath, param = 'tournament' }: { options: Option[]; value: number; basePath: string; param?: string }) {
  const router = useRouter();
  return (
    <select
      aria-label="Tournament"
      value={value}
      onChange={(event) => router.push(`${basePath}?${param}=${event.target.value}`)}
      className="h-12 w-full appearance-none rounded-[10px] border border-line bg-bg2 bg-[length:16px] bg-[right_14px_center] bg-no-repeat px-4 pr-10 text-[15px] text-text outline-none focus:border-primary md:w-[360px]"
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%237D84A8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
      }}
    >
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.title}
        </option>
      ))}
    </select>
  );
}
