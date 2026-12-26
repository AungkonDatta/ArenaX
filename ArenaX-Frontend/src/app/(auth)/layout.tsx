import { AuthArt } from '@/components/auth/auth-art';
import { Logo } from '@/components/layout/logo';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <AuthArt />
      <div className="flex flex-col px-5 py-8 sm:px-10 lg:px-[120px]">
        <div className="lg:hidden">
          <Logo />
        </div>
        <div className="flex flex-1 items-center">
          <div className="w-full max-w-[480px]">{children}</div>
        </div>
      </div>
    </div>
  );
}
