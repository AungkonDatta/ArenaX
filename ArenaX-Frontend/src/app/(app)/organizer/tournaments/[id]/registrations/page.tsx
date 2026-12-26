import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { parseId } from '@/lib/data';
import { RegistrationsView } from '@/components/organizer/registrations-view';

export const metadata: Metadata = { title: 'Registrations' };

export default async function RegistrationsPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ status?: string }> }) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const tournamentId = parseId(id);
  if (!tournamentId) {
    notFound();
  }
  return <RegistrationsView tournamentId={tournamentId} statusParam={query.status} />;
}
