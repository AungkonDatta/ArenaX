'use client';

import Link from 'next/link';
import { useId } from 'react';

export function LogoMark({ size = 34 }: { size?: number }) {
  const id = `arenax-logo-${useId().replace(/:/g, '')}`;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7C5CFF" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <path d="M20 2 36 11v18L20 38 4 29V11L20 2Z" fill={`url(#${id})`} />
      <path d="M20 10 28 30h-4.4l-1.6-4.2h-4L16.4 30H12l8-20Zm0 7.6-1.4 4.6h2.8L20 17.6Z" fill="#0A0B14" />
    </svg>
  );
}

export function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5">
      <LogoMark />
      <span className="text-[22px] font-extrabold tracking-tight">ArenaX</span>
    </Link>
  );
}
