import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';

interface PaginationProps {
  page: number;
  totalPages: number;
  basePath: string;
  params: Record<string, string | undefined>;
}

function href(basePath: string, params: Record<string, string | undefined>, page: number) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value && key !== 'page') {
      search.set(key, value);
    }
  }
  if (page > 1) {
    search.set('page', String(page));
  }
  const query = search.toString();
  return query ? `${basePath}?${query}` : basePath;
}

export function Pagination({ page, totalPages, basePath, params }: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1).filter(
    (item) => item === 1 || item === totalPages || Math.abs(item - page) <= 1,
  );
  const box = 'flex h-10 min-w-10 items-center justify-center rounded-[10px] border px-3 text-sm font-semibold';
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <p className="text-[13px] font-medium text-muted">
        Page {page} of {totalPages}
      </p>
      <nav className="flex items-center gap-2">
        {page > 1 ? (
          <Link href={href(basePath, params, page - 1)} className={cn(box, 'border-line bg-surface text-text2 hover:border-line2')} aria-label="Previous page">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        ) : (
          <span className={cn(box, 'border-line bg-surface text-muted opacity-50')}>
            <ChevronLeft className="h-4 w-4" />
          </span>
        )}
        {pages.map((item, index) => (
          <span key={item} className="flex items-center gap-2">
            {index > 0 && item - pages[index - 1] > 1 && <span className="text-muted">…</span>}
            <Link
              href={href(basePath, params, item)}
              className={cn(box, item === page ? 'border-primary bg-primary text-white' : 'border-line bg-surface text-text2 hover:border-line2')}
            >
              {item}
            </Link>
          </span>
        ))}
        {page < totalPages ? (
          <Link href={href(basePath, params, page + 1)} className={cn(box, 'border-line bg-surface text-text2 hover:border-line2')} aria-label="Next page">
            <ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <span className={cn(box, 'border-line bg-surface text-muted opacity-50')}>
            <ChevronRight className="h-4 w-4" />
          </span>
        )}
      </nav>
    </div>
  );
}
