'use client';

import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';

export function Carousel({ children, count }: { children: React.ReactNode; count: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  function scrollBy(direction: number) {
    const el = ref.current;
    if (!el) {
      return;
    }
    const card = el.querySelector<HTMLElement>('[data-slide]');
    const step = card ? card.offsetWidth + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  }

  function onScroll() {
    const el = ref.current;
    if (!el) {
      return;
    }
    const card = el.querySelector<HTMLElement>('[data-slide]');
    const step = card ? card.offsetWidth + 24 : 1;
    setIndex(Math.round(el.scrollLeft / step));
  }

  return (
    <div>
      <div className="mb-6 hidden justify-end gap-3 md:flex">
        <button onClick={() => scrollBy(-1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-text2 hover:border-line2" aria-label="Previous">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button onClick={() => scrollBy(1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-line2 bg-surface2 text-text hover:border-primary" aria-label="Next">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
      <div ref={ref} onScroll={onScroll} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-2 sm:gap-6">
        {children}
      </div>
      <div className="mt-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {Array.from({ length: Math.min(count, 6) }).map((_, item) => (
            <span key={item} className={cn('h-1.5 rounded-full transition-all', item === Math.min(index, 5) ? 'w-7 bg-primary' : 'w-2.5 bg-surface3')} />
          ))}
        </div>
        <span className="text-[13px] font-medium text-muted">Drag or swipe to explore →</span>
      </div>
    </div>
  );
}

export function Slide({ children }: { children: React.ReactNode }) {
  return (
    <div data-slide className="w-[300px] shrink-0 snap-start sm:w-[328px]">
      {children}
    </div>
  );
}
