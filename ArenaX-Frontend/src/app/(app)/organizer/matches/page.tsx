import type { Metadata } from 'next';
import { Swords } from 'lucide-react';
import { getOwnTournaments } from '@/lib/data';
import { getSession } from '@/lib/session';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { MatchesView } from '@/components/organizer/matches-view';

export const metadata: Metadata = { title: 'Match management' };

export default async function MatchesIndex({ searchParams }: { searchParams: Promise<{ tournament?: string }> }) {
  const { tournament } = await searchParams;
  const session = (await getSession())!;
  const own = await getOwnTournaments(session.id);
  const started = own.filter((item) => item.status === 'ONGOING' || item.status === 'COMPLETED');
  const target = started.find((item) => String(item.id) === tournament) ?? started.find((item) => item.status === 'ONGOING') ?? started[0];
  if (target) {
    return <MatchesView tournamentId={target.id} />;
  }
  return (
    <>
      <PageHeader title="Matches" subtitle="Schedule matches and enter results." />
      <EmptyState icon={<Swords className="h-8 w-8" />} title="No live tournament" description="Matches are created when you generate a bracket from the registrations page." action={<ButtonLink href="/organizer/registrations">Go to registrations</ButtonLink>} />
    </>
  );
}
