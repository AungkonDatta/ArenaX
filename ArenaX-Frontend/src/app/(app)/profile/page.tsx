import type { Metadata } from 'next';
import { getMe } from '@/lib/data';
import { Avatar } from '@/components/ui/avatar';
import { RoleBadge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { CopyId } from '@/components/profile/copy-id';
import { ProfileForm } from '@/components/profile/profile-form';

export const metadata: Metadata = { title: 'Profile' };

export default async function ProfilePage() {
  const user = await getMe();
  return (
    <>
      <PageHeader title="Profile" subtitle="Update how other players see you." />
      <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
        <Card className="overflow-hidden">
          <div className="h-[120px] bg-gradient-to-br from-primary to-[#0E5E73]" />
          <div className="-mt-12 flex flex-col items-center px-6 pb-7 text-center">
            <span className="rounded-full bg-surface p-1.5">
              <Avatar name={user.name} seed={user.id} size={96} />
            </span>
            <h2 className="mt-3 text-xl font-extrabold">{user.name}</h2>
            <p className="text-[13px] text-muted">{user.email}</p>
            <div className="mt-3">
              <RoleBadge role={user.role} />
            </div>
            {user.role === 'PLAYER' ? (
              <>
                <div className="mt-6 flex w-full items-center justify-between rounded-xl border border-line bg-bg2 px-4 py-3 text-left">
                  <span>
                    <span className="block text-xs font-medium text-muted">Your Player ID</span>
                    <span className="block text-lg font-extrabold text-cyan">#{user.id}</span>
                  </span>
                  <CopyId id={user.id} />
                </div>
                <p className="mt-4 text-xs text-muted">Share this ID so a captain can add you.</p>
              </>
            ) : (
              <p className="mt-6 text-xs text-muted">User ID #{user.id}</p>
            )}
          </div>
        </Card>
        <Card className="p-7">
          <ProfileForm user={user} />
        </Card>
      </div>
    </>
  );
}
