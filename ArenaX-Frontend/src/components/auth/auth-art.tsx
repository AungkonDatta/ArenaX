import { LogoMark } from '@/components/layout/logo';

const cards = [
  { short: 'VAL', from: '#FF4655', to: '#5B1023', className: 'left-[16%] top-[21%] -rotate-[8deg]' },
  { short: 'PUBG', from: '#F59E0B', to: '#5A2E04', className: 'left-[41%] top-[25%] rotate-[6deg]' },
  { short: 'eFB', from: '#22D3EE', to: '#1E2A8A', className: 'left-[29%] top-[36%] -rotate-2' },
];

export function AuthArt() {
  return (
    <div className="relative hidden h-full min-h-screen overflow-hidden bg-gradient-to-br from-[#2A1B7A] to-[#06323D] lg:block">
      <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_30%_20%,rgba(124,92,255,0.45),transparent_70%),radial-gradient(50%_40%_at_80%_90%,rgba(34,211,238,0.3),transparent_70%)]" />
      <div className="absolute inset-0 bg-[repeating-linear-gradient(115deg,rgba(255,255,255,0.03)_0_40px,transparent_40px_90px)]" />
      <div className="absolute left-14 top-14 flex items-center gap-2.5">
        <LogoMark size={38} />
        <span className="text-2xl font-extrabold">ArenaX</span>
      </div>
      {cards.map((card) => (
        <div
          key={card.short}
          className={`absolute h-[140px] w-[220px] rounded-[18px] border border-white/25 ${card.className}`}
          style={{ background: `linear-gradient(135deg, ${card.from}, ${card.to})` }}
        >
          <span className="absolute bottom-3 right-5 text-[46px] font-black text-white/35">{card.short}</span>
        </div>
      ))}
      <div className="absolute bottom-24 left-14 right-14">
        <p className="text-[52px] font-black leading-[1.1] tracking-tight">Your campus.</p>
        <p className="text-gradient text-[52px] font-black leading-[1.1] tracking-tight">Your arena.</p>
        <p className="mt-5 text-base text-text2">Valorant, PUBG Mobile and eFootball tournaments for AIUB students.</p>
      </div>
    </div>
  );
}
