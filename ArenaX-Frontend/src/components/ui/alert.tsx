import { AlertTriangle, CircleX, Info } from 'lucide-react';
import { cn } from '@/lib/cn';

const styles = {
  error: { box: 'border-red/50 bg-red/10 text-[#FECACA]', icon: <CircleX className="h-5 w-5 shrink-0 text-red" /> },
  warning: { box: 'border-amber/40 bg-amber/10 text-[#FCD34D]', icon: <AlertTriangle className="h-5 w-5 shrink-0 text-amber" /> },
  info: { box: 'border-cyan/35 bg-cyan/10 text-text2', icon: <Info className="h-5 w-5 shrink-0 text-cyan" /> },
};

export function Alert({ kind = 'error', children, className }: { kind?: keyof typeof styles; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('flex items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium', styles[kind].box, className)} role={kind === 'error' ? 'alert' : undefined}>
      {styles[kind].icon}
      <div>{children}</div>
    </div>
  );
}
