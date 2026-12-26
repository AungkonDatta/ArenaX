import type { Metadata } from 'next';
import { Search, X } from 'lucide-react';
import { api } from '@/lib/api';
import type { Paginated, Tournament, TournamentStatus } from '@/lib/types';
import { ButtonLink } from '@/components/ui/button';
import { ChipLink } from '@/components/ui/chip';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import { SearchBox } from '@/components/tournament/search-box';
import { TournamentCard } from '@/components/tournament/tournament-card';

export const metadata: Metadata = { title: 'Tournaments' };

const FILTERS: { label: string; value?: TournamentStatus }[] = [
  { label: 'All' },
  { label: 'Open', value: 'OPEN' },
  { label: 'Live', value: 'ONGOING' },
  { label: 'Completed', value: 'COMPLETED' },
];

const PAGE_SIZE = 9;

export default async function TournamentsPage({ searchParams }: { searchParams: Promise<{ search?: string; status?: string; page?: string }> }) {
  const params = await searchParams;
  const status = FILTERS.find((item) => item.value === params.status?.toUpperCase())?.value;
  const page = Math.max(1, Number(params.page) || 1);
  const search = params.search?.trim() ?? '';
  const result = await api<Paginated<Tournament>>('/tournaments', { query: { search, status, page, limit: PAGE_SIZE }, auth: false });
  const current = { search: search || undefined, status: status?.toLowerCase() };

  function chipHref(value?: TournamentStatus) {
    const query = new URLSearchParams();
    if (search) {
      query.set('search', search);
    }
    if (value) {
      query.set('status', value.toLowerCase());
    }
    const text = query.toString();
    return text ? `/tournaments?${text}` : '/tournaments';
  }

  return (
    <div className="relative">
      <div className="glow-violet pointer-events-none absolute inset-x-0 top-0 h-[600px]" />
      <div className="relative mx-auto max-w-page px-4 pt-14 sm:px-6 lg:px-0">
        <h1 className="text-[34px] font-black tracking-tight sm:text-[40px]">Tournaments</h1>
        <p className="mt-2 text-base text-muted">Find an open tournament for your team, or follow the live ones.</p>
        <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center">
          <SearchBox basePath="/tournaments" value={search} params={current} placeholder="Search by tournament title" />
          <div className="flex flex-wrap gap-2.5">
            {FILTERS.map((item) => (
              <ChipLink key={item.label} href={chipHref(item.value)} active={item.value === status}>
                {item.label}
              </ChipLink>
            ))}
          </div>
        </div>
        <p className="mb-6 mt-8 text-[13px] font-medium text-muted">
          Showing {result.items.length} of {result.meta.total} tournaments
        </p>
        {result.items.length > 0 ? (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {result.items.map((tournament) => (
                <TournamentCard key={tournament.id} tournament={tournament} />
              ))}
            </div>
            <div className="mt-12">
              <Pagination page={result.meta.page} totalPages={result.meta.totalPages} basePath="/tournaments" params={current} />
            </div>
          </>
        ) : (
          <EmptyState
            icon={<Search className="h-8 w-8" />}
            title="No tournaments found"
            description={search || status ? `Nothing matches${search ? ` "${search}"` : ''}${status ? ` with the ${FILTERS.find((item) => item.value === status)?.label} filter` : ''}. Try another search or clear the filters.` : 'No tournament has been created yet.'}
            action={
              search || status ? (
                <ButtonLink href="/tournaments" variant="secondary" size="sm" className="h-11 px-5" icon={<X className="h-4 w-4" />}>
                  Clear filters
                </ButtonLink>
              ) : undefined
            }
          />
        )}
      </div>
    </div>
  );
}
