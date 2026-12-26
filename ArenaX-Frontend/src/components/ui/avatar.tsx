import { cn } from '@/lib/cn';
import { initials } from '@/lib/format';

const palette = ['#7C5CFF', '#22D3EE', '#FF3D81', '#F59E0B', '#22C55E', '#9B82FF', '#EF4444'];

function pick(seed: string | number) {
  const text = String(seed);
  const sum = text.split('').reduce((total, char) => total + char.charCodeAt(0), 0);
  return palette[sum % palette.length];
}

export function Avatar({ name, size = 36, seed, className }: { name: string; size?: number; seed?: string | number; className?: string }) {
  const color = pick(seed ?? name);
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center rounded-full border-2 font-bold', className)}
      style={{ width: size, height: size, borderColor: color, color, backgroundColor: `${color}26`, fontSize: size * 0.36 }}
    >
      {initials(name)}
    </span>
  );
}

export function TeamLogo({ tag, size = 36, className }: { tag: string; size?: number; className?: string }) {
  const color = pick(tag);
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center rounded-xl border-2 font-extrabold tracking-tight', className)}
      style={{ width: size, height: size, borderColor: color, color, backgroundColor: `${color}26`, fontSize: Math.max(10, size * 0.3) }}
    >
      {tag.slice(0, 3).toUpperCase()}
    </span>
  );
}
