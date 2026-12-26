import Link from 'next/link';
import { Logo } from './logo';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-bg2">
      <div className="mx-auto flex max-w-page flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-0">
        <div>
          <Logo />
          <p className="mt-4 text-[13px] text-muted">© 2026 ArenaX · AIUB CSC4161 · Team 6</p>
        </div>
        <nav className="flex flex-wrap gap-8 text-sm font-medium text-text2">
          <Link href="/tournaments" className="hover:text-text">Tournaments</Link>
          <Link href="/matches" className="hover:text-text">Matches</Link>
          <Link href="/login" className="hover:text-text">Log in</Link>
          <Link href="/register" className="hover:text-text">Sign up</Link>
        </nav>
      </div>
    </footer>
  );
}
