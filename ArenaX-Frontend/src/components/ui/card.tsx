import { cn } from '@/lib/cn';

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('rounded-2xl border border-line bg-surface', className)}>{children}</div>;
}

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ReactNode;
  tone?: 'primary' | 'cyan' | 'pink' | 'amber' | 'green';
}

const toneClass = {
  primary: 'bg-primary/15 text-primary2',
  cyan: 'bg-cyan/15 text-cyan',
  pink: 'bg-pink/15 text-pink',
  amber: 'bg-amber/15 text-amber',
  green: 'bg-green/15 text-green',
};

export function StatCard({ label, value, hint, icon, tone = 'primary' }: StatCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-3.5">
        <span className={cn('flex h-10 w-10 items-center justify-center rounded-xl', toneClass[tone])}>{icon}</span>
        <div>
          <p className="text-[13px] font-medium text-muted">{label}</p>
          <p className="text-2xl font-black leading-tight">{value}</p>
        </div>
      </div>
      {hint && <p className="mt-3 text-xs text-text2">{hint}</p>}
    </Card>
  );
}
