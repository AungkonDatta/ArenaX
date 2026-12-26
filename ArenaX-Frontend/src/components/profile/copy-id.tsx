'use client';

import { useState } from 'react';

export function CopyId({ id }: { id: number }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(String(id));
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          setCopied(false);
        }
      }}
      className="rounded-lg border border-line2 bg-surface2 px-4 py-1.5 text-xs font-semibold hover:border-primary"
    >
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}
