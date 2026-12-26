import type { Metadata } from 'next';
import { List } from 'lucide-react';
import { getOwnTournaments } from '@/lib/data';
import { getSession } from '@/lib/session';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { RegistrationsView } from '@/components/organizer/registrations-view';

export const metadata: Metadata = { title: 'Registrations' };

export default async function RegistrationsIndex({ searchParams }: { searchParams: Promise<{ tournament?: string; status?: string }> }) {
  const { tournament, status } = await searchParams;
  const session = (await getSession())!;
  const own = await getOwnTournaments(session.id);
  const chosen = own.find((item) => String(item.id) === tournament && item.status !== 'DRAFT');
  const target = chosen ?? own.find((item) => item.status === 'OPEN') ?? own.find((item) => item.status !== 'DRAFT');
  if (target) {
    return <RegistrationsView tournamentId={target.id} statusParam={status} />;
  }
  return (
    <>
      <PageHeader title="Registrations" subtitle="Review the teams that registered for your tournaments." />
      <EmptyState icon={<List className="h-8 w-8" />} title="No open tournament" description="Open registration for a tournament first. Drafts do not take registrations." action={<ButtonLink href="/organizer/dashboard">Go to dashboard</ButtonLink>} />
    </>
  );
}
