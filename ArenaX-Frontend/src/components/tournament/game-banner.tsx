import { cn } from '@/lib/cn';
import { gameGradient, gameShort } from '@/lib/format';

export function GameBanner({ game, className, textClass = 'text-[64px]' }: { game: string; className?: string; textClass?: string }) {
  const [from, to] = gameGradient(game);
  return (
    <div className={cn('relative overflow-hidden', className)} style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}>
      <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_85%_10%,rgba(255,255,255,0.25),transparent_70%)]" />
      <div className="absolute inset-y-0 left-[45%] w-[22%] -skew-x-[30deg] bg-white/5" />
      <div className="absolute inset-y-0 left-[70%] w-[8%] -skew-x-[30deg] bg-white/5" />
      <span className={cn('absolute bottom-2 right-4 font-black tracking-tighter text-white/15', textClass)}>{gameShort(game)}</span>
    </div>
  );
}

export function GameIcon({ game, size = 40 }: { game: string; size?: number }) {
  const [from, to] = gameGradient(game);
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-[10px] font-black text-white"
      style={{ width: size, height: size, background: `linear-gradient(135deg, ${from}, ${to})`, fontSize: size * 0.4 }}
    >
      {gameShort(game)[0]}
    </span>
  );
}
