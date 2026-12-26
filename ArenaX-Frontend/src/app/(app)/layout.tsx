import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { MobileTabBar, MobileTopBar, Sidebar } from '@/components/layout/sidebar';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }
  return (
    <div className="min-h-screen">
      <Sidebar user={session} />
      <MobileTopBar user={session} />
      <div className="relative lg:pl-[260px]">
        <div className="glow-violet pointer-events-none absolute inset-x-0 top-0 h-[500px]" />
        <main className="relative mx-auto max-w-[1180px] px-4 pb-28 pt-8 sm:px-6 lg:px-12 lg:pb-12 lg:pt-10">{children}</main>
      </div>
      <MobileTabBar user={session} />
    </div>
  );
}
