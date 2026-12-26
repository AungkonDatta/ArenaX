import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { parseId } from '@/lib/data';
import { MatchesView } from '@/components/organizer/matches-view';

export const metadata: Metadata = { title: 'Match management' };

export default async function MatchManagementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tournamentId = parseId(id);
  if (!tournamentId) {
    notFound();
  }
  return <MatchesView tournamentId={tournamentId} />;
}
