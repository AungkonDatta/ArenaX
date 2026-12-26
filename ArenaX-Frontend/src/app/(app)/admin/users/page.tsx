import type { Metadata } from 'next';
import { Shield, Users } from 'lucide-react';
import { api } from '@/lib/api';
import { formatShortDate } from '@/lib/format';
import { getSession } from '@/lib/session';
import type { Paginated, Role, User } from '@/lib/types';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ChipLink } from '@/components/ui/chip';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { Pagination } from '@/components/ui/pagination';
import { SearchBox } from '@/components/tournament/search-box';
import { CreateStaffButton } from '@/components/admin/create-staff-drawer';
import { DeactivateButton, RoleSelect } from '@/components/admin/user-row-actions';

export const metadata: Metadata = { title: 'Users' };

const FILTERS: { label: string; value?: Role }[] = [
  { label: 'All roles' },
  { label: 'Player', value: 'PLAYER' },
  { label: 'Organizer', value: 'ORGANIZER' },
  { label: 'Admin', value: 'ADMIN' },
];

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ search?: string; role?: string; page?: string }> }) {
  const params = await searchParams;
  const session = (await getSession())!;
  const role = FILTERS.find((item) => item.value === params.role?.toUpperCase())?.value;
  const search = params.search?.trim() ?? '';
  const page = Math.max(1, Number(params.page) || 1);
  const result = await api<Paginated<User>>('/users', { query: { role, search, page, limit: 10 } });
  const current = { search: search || undefined, role: role?.toLowerCase() };

  return (
    <>
      <PageHeader title="Users" subtitle={`${result.meta.total} accounts · change roles or deactivate accounts`} actions={<CreateStaffButton />} />
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center">
        <SearchBox basePath="/admin/users" value={search} params={current} placeholder="Search by name or email" />
        <div className="flex flex-wrap gap-2.5">
          {FILTERS.map((item) => {
            const query = new URLSearchParams();
            if (search) {
              query.set('search', search);
            }
            if (item.value) {
              query.set('role', item.value.toLowerCase());
            }
            const text = query.toString();
            return (
              <ChipLink key={item.label} href={text ? `/admin/users?${text}` : '/admin/users'} active={item.value === role}>
                {item.label}
              </ChipLink>
            );
          })}
        </div>
      </div>
      {result.items.length === 0 ? (
        <EmptyState icon={<Users className="h-8 w-8" />} title="No users found" description="Try another search or role filter." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full min-w-[820px] text-left">
            <thead>
              <tr className="bg-surface2 text-xs font-bold uppercase tracking-[0.08em] text-muted">
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5">Action</th>
              </tr>
            </thead>
            <tbody>
              {result.items.map((user) => {
                const self = user.id === session.id;
                return (
                  <tr key={user.id} className="border-t border-line">
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-3">
                        <Avatar name={user.name} seed={user.id} size={36} />
                        <span>
                          <span className="block text-sm font-semibold">{user.name}</span>
                          <span className="block text-xs text-muted">
                            {user.email} · ID #{user.id}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="px-5">
                      <RoleSelect userId={user.id} role={user.role} self={self} />
                    </td>
                    <td className="px-5">{user.isActive ? <Badge tone="green">Active</Badge> : <Badge tone="red">Inactive</Badge>}</td>
                    <td className="px-5 text-sm text-text2">{formatShortDate(user.createdAt)}</td>
                    <td className="px-5">
                      {self ? <span className="text-[13px] text-muted">You</span> : user.isActive ? <DeactivateButton userId={user.id} name={user.name} /> : <span className="text-[13px] text-muted">Cannot log in</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-6">
        <Pagination page={result.meta.page} totalPages={result.meta.totalPages} basePath="/admin/users" params={current} />
      </div>
      <p className="mt-6 flex items-center gap-2 text-[13px] text-muted">
        <Shield className="h-4 w-4" /> Admins cannot change their own role or deactivate themselves. Inactive users cannot log in.
      </p>
    </>
  );
}
