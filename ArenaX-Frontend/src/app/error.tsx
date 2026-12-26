'use client';

import { RotateCcw, TriangleAlert } from 'lucide-react';
import { Button, ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center px-4 py-16">
      <EmptyState
        className="w-full"
        icon={<TriangleAlert className="h-8 w-8" />}
        title="Something went wrong"
        description={error.message && !error.digest ? error.message : 'We could not load this page. Check that the ArenaX API is running, then try again.'}
        action={
          <div className="flex gap-3">
            <Button icon={<RotateCcw className="h-4 w-4" />} onClick={reset}>
              Try again
            </Button>
            <ButtonLink href="/" variant="secondary">
              Home
            </ButtonLink>
          </div>
        }
      />
    </div>
  );
}
