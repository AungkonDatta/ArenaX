'use client';

import { createContext, useCallback, useContext, useState } from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/cn';

type ToastKind = 'success' | 'error';

interface ToastItem {
  id: number;
  kind: ToastKind;
  title: string;
  description?: string;
}

interface ToastContextValue {
  notify: (kind: ToastKind, title: string, description?: string) => void;
}

const ToastContext = createContext<ToastContextValue>({ notify: () => undefined });

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const notify = useCallback((kind: ToastKind, title: string, description?: string) => {
    const id = Date.now() + Math.random();
    setItems((current) => [...current, { id, kind, title, description }]);
    setTimeout(() => setItems((current) => current.filter((item) => item.id !== id)), 6000);
  }, []);

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="pointer-events-none fixed bottom-24 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3 lg:bottom-6 lg:right-6">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-2xl border bg-surface2 p-4 shadow-xl',
              item.kind === 'success' ? 'border-green/70' : 'border-red/70',
            )}
          >
            <span className={cn('mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full', item.kind === 'success' ? 'bg-green/20 text-green' : 'bg-red/20 text-red')}>
              {item.kind === 'success' ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
            </span>
            <div>
              <p className="text-sm font-bold">{item.title}</p>
              {item.description && <p className="mt-0.5 text-xs text-muted">{item.description}</p>}
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
