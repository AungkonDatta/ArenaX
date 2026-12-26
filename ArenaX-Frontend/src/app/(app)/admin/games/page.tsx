import type { Metadata } from 'next';
import { Gamepad2, Shield } from 'lucide-react';
import { apiAll } from '@/lib/api';
import { countTournaments } from '@/lib/data';
import { teamSizeLabel } from '@/lib/format';
import type { Game } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { GameBanner } from '@/components/tournament/game-banner';
import { GameCardActions } from '@/components/admin/game-card-actions';
import { GameForm } from '@/components/admin/game-form';

export const metadata: Metadata = { title: 'Games' };

export default async function GamesPage() {
  const games = await apiAll<Game>('/games');
  const counts = await Promise.all(games.map((game) => countTournaments({ gameId: game.id })));

  return (
    <>
      <PageHeader title="Games" subtitle="Games that organizers can pick when they create a tournament." />
      {games.length === 0 ? (
        <EmptyState icon={<Gamepad2 className="h-8 w-8" />} title="No games yet" description="Add the first game below." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {games.map((game, index) => (
            <Card key={game.id} className="overflow-hidden">
              <GameBanner game={game.name} className="h-[150px]" textClass="text-[72px]" />
              <div className="p-6">
                <p className="text-[22px] font-extrabold">{game.name}</p>
                <p className="text-[13px] text-muted">{game.genre ?? 'No genre'}</p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-[10px] border border-line bg-bg2 px-4 py-3">
                    <p className="text-[11px] font-medium text-muted">Team size</p>
                    <p className="text-[15px] font-bold">{teamSizeLabel(game.teamSize)}</p>
                  </div>
                  <div className="rounded-[10px] border border-line bg-bg2 px-4 py-3">
                    <p className="text-[11px] font-medium text-muted">Tournaments</p>
                    <p className="text-[15px] font-bold">{counts[index]}</p>
                  </div>
                </div>
                <div className="mt-5">
                  <GameCardActions game={game} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Card className="mt-8 p-7">
        <h2 className="text-lg font-extrabold">Add a game</h2>
        <p className="mb-5 mt-1 text-[13px] text-muted">Team size is used to check rosters when a team registers.</p>
        <GameForm />
      </Card>
      <p className="mt-6 flex items-center gap-2 text-[13px] text-muted">
        <Shield className="h-4 w-4" /> A game that is used by a tournament cannot be deleted.
      </p>
    </>
  );
}
