export function Progress({ value }: { value: number }) {
  const width = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface3">
      <div className="h-full rounded-full bg-gradient-to-r from-primary to-cyan" style={{ width: `${width}%` }} />
    </div>
  );
}
