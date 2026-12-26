import type { Metadata } from 'next';
import { apiAll } from '@/lib/api';
import type { Game } from '@/lib/types';
import { PageHeader } from '@/components/ui/page-header';
import { CreateTournamentForm } from '@/components/organizer/create-tournament-form';

export const metadata: Metadata = { title: 'Create tournament' };

export default async function NewTournamentPage() {
  const games = await apiAll<Game>('/games');
  return (
    <>
      <PageHeader title="Create tournament" subtitle="It is saved as a Draft. Open it when you are ready for registrations." />
      <CreateTournamentForm games={games} />
    </>
  );
}
