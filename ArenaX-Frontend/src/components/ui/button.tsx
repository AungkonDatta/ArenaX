import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'success' | 'danger' | 'cyan' | 'outline-danger' | 'outline-success' | 'outline-cyan';
type Size = 'sm' | 'md' | 'lg';

const variants: Record<Variant, string> = {
  primary: 'bg-gradient-to-r from-primary to-[#6A4BF0] text-white hover:brightness-110 shadow-[0_8px_24px_-12px_rgba(124,92,255,0.8)]',
  secondary: 'bg-surface2 text-text border border-line hover:border-line2',
  ghost: 'bg-transparent text-text border border-line hover:bg-surface',
  success: 'bg-green/15 text-[#86EFAC] border border-green/50 hover:bg-green/25',
  danger: 'bg-red/15 text-[#FCA5A5] border border-red/60 hover:bg-red/25',
  cyan: 'bg-cyan text-bg hover:brightness-110',
  'outline-danger': 'bg-transparent text-[#FCA5A5] border border-red/60 hover:bg-red/10',
  'outline-success': 'bg-transparent text-[#86EFAC] border border-green/60 hover:bg-green/10',
  'outline-cyan': 'bg-transparent text-cyan border border-cyan/60 hover:bg-cyan/10',
};

const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-[13px] rounded-lg gap-1.5',
  md: 'h-11 px-5 text-[15px] rounded-[10px] gap-2',
  lg: 'h-[52px] px-6 text-base rounded-[10px] gap-2',
};

const base = 'inline-flex items-center justify-center font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: React.ReactNode;
}

export function Button({ variant = 'primary', size = 'md', loading, icon, className, children, disabled, ...props }: ButtonProps) {
  return (
    <button className={cn(base, variants[variant], sizes[size], className)} disabled={disabled || loading} {...props}>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {children}
    </button>
  );
}

interface ButtonLinkProps {
  href: string;
  variant?: Variant;
  size?: Size;
  icon?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export function ButtonLink({ href, variant = 'primary', size = 'md', icon, className, children }: ButtonLinkProps) {
  return (
    <Link href={href} className={cn(base, variants[variant], sizes[size], className)}>
      {icon}
      {children}
    </Link>
  );
}
