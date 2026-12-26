import type { Metadata } from 'next';
import '@fontsource-variable/inter';
import './globals.css';
import { ToastProvider } from '@/components/ui/toast';

export const metadata: Metadata = {
  title: {
    default: 'ArenaX · University e-sports tournaments',
    template: '%s · ArenaX',
  },
  description: 'Run university e-sports tournaments end to end: teams, registrations, brackets and standings.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-bg font-sans text-text">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
