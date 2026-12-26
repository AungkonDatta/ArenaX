import { Trophy } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';

export default function TournamentNotFound() {
  return (
    <div className="mx-auto max-w-page px-4 py-20 sm:px-6 lg:px-0">
      <EmptyState icon={<Trophy className="h-8 w-8" />} title="Tournament not found" description="It may have been deleted, or the link is wrong." action={<ButtonLink href="/tournaments">Browse tournaments</ButtonLink>} />
    </div>
  );
}
