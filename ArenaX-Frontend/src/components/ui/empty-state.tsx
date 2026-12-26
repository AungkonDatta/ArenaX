import { cn } from '@/lib/cn';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center rounded-2xl border border-dashed border-line2 px-6 py-14 text-center', className)}>
      <span className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-primary/15 text-primary2 ring-[14px] ring-primary/10">{icon}</span>
      <h3 className="text-xl font-extrabold">{title}</h3>
      {description && <p className="mt-2 max-w-lg text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
