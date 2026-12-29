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

const HERO_STRIPES = [700, 810, 920, 1030, 1140, 1250, 1360];

export function GameHeroBanner({ game }: { game: string }) {
  const [from, to] = gameGradient(game);
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}>
      <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_85%_10%,rgba(255,255,255,0.22),transparent_100%)]" />
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full fill-white/[0.04]" viewBox="0 0 1440 280" preserveAspectRatio="none">
        {HERO_STRIPES.map((x) => (
          <path key={x} d={`M${x} 0h60L${x - 100} 280h-60Z`} />
        ))}
      </svg>
      <span className="absolute -bottom-[5px] right-4 text-[120px] font-black leading-none tracking-[-0.04em] text-white/10 sm:right-[60px] sm:text-[200px]">
        {gameShort(game)}
      </span>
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
