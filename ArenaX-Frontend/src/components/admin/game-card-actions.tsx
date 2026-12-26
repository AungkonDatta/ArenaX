'use client';

import { useState, useTransition } from 'react';
import { deleteGameAction } from '@/lib/actions/admin';
import type { Game } from '@/lib/types';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { GameForm } from './game-form';

export function GameCardActions({ game }: { game: Game }) {
  const { notify } = useToast();
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex items-center justify-between">
      <button onClick={() => setEditing(true)} className="text-[13px] font-semibold text-primary2 hover:underline">
        Edit
      </button>
      <button
        disabled={pending}
        onClick={() => {
          if (!window.confirm(`Delete ${game.name}?`)) {
            return;
          }
          startTransition(async () => {
            const result = await deleteGameAction(game.id);
            notify(result.ok ? 'success' : 'error', result.ok ? 'Game deleted' : 'Could not delete the game', result.ok ? game.name : `${result.message}. A game used by a tournament cannot be deleted.`);
          });
        }}
        className="text-[13px] font-semibold text-[#FCA5A5] hover:underline disabled:opacity-50"
      >
        Delete
      </button>
      {editing && (
        <Modal open={editing} onClose={() => setEditing(false)} title={`Edit ${game.name}`} subtitle="Team size is used to check rosters when a team registers.">
          <GameForm game={game} onDone={() => setEditing(false)} />
        </Modal>
      )}
    </div>
  );
}
