import { cn } from '@/lib/cn';

interface FieldWrapProps {
  label?: string;
  htmlFor?: string;
  error?: string;
  note?: string;
  className?: string;
  children: React.ReactNode;
}

export function FieldWrap({ label, htmlFor, error, note, className, children }: FieldWrapProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={htmlFor} className="text-[13px] font-semibold text-text2">
          {label}
        </label>
      )}
      {children}
      {error ? <p className="text-xs font-medium text-red">{error}</p> : note ? <p className="text-xs text-muted">{note}</p> : null}
    </div>
  );
}

const control =
  'w-full rounded-[10px] border bg-bg2 text-[15px] text-text placeholder:text-muted outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  note?: string;
  icon?: React.ReactNode;
  trailing?: React.ReactNode;
  wrapClassName?: string;
}

export function Input({ label, error, note, icon, trailing, wrapClassName, className, id, ...props }: InputProps) {
  const inputId = id ?? props.name;
  return (
    <FieldWrap label={label} htmlFor={inputId} error={error} note={note} className={wrapClassName}>
      <div className="relative">
        {icon && <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">{icon}</span>}
        <input
          id={inputId}
          className={cn(control, 'h-[46px] px-3.5', icon ? 'pl-11' : '', trailing ? 'pr-12' : '', error ? 'border-red' : 'border-line', className)}
          aria-invalid={Boolean(error)}
          {...props}
        />
        {trailing && <span className="absolute right-1.5 top-1/2 -translate-y-1/2">{trailing}</span>}
      </div>
    </FieldWrap>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  note?: string;
  wrapClassName?: string;
}

export function Select({ label, error, note, wrapClassName, className, id, children, ...props }: SelectProps) {
  const selectId = id ?? props.name;
  return (
    <FieldWrap label={label} htmlFor={selectId} error={error} note={note} className={wrapClassName}>
      <select
        id={selectId}
        className={cn(control, 'h-[46px] appearance-none bg-[length:16px] bg-[right_14px_center] bg-no-repeat px-3.5 pr-10', error ? 'border-red' : 'border-line', className)}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%237D84A8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        }}
        {...props}
      >
        {children}
      </select>
    </FieldWrap>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  note?: string;
  wrapClassName?: string;
}

export function Textarea({ label, error, note, wrapClassName, className, id, ...props }: TextareaProps) {
  const areaId = id ?? props.name;
  return (
    <FieldWrap label={label} htmlFor={areaId} error={error} note={note} className={wrapClassName}>
      <textarea id={areaId} className={cn(control, 'min-h-[110px] px-4 py-3', error ? 'border-red' : 'border-line', className)} {...props} />
    </FieldWrap>
  );
}
