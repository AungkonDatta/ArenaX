import { Compass } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl items-center px-4">
      <EmptyState className="w-full" icon={<Compass className="h-8 w-8" />} title="Page not found" description="The page you are looking for does not exist or has moved." action={<ButtonLink href="/">Back to home</ButtonLink>} />
    </div>
  );
}
