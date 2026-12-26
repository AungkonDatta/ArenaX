import type { Metadata } from 'next';
import { ArrowRight, ScrollText } from 'lucide-react';
import { api } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import type { AuditLog, Paginated } from '@/lib/types';
import { Alert } from '@/components/ui/alert';
import { Avatar } from '@/components/ui/avatar';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { Pagination } from '@/components/ui/pagination';
import { AuditFilters } from '@/components/admin/audit-filters';

export const metadata: Metadata = { title: 'Audit logs' };

const ACTIONS: Record<string, { label: string; className: string }> = {
  INSERT: { label: 'Create', className: 'bg-green/15 text-green' },
  CREATE: { label: 'Create', className: 'bg-green/15 text-green' },
  UPDATE: { label: 'Update', className: 'bg-cyan/15 text-cyan' },
  DELETE: { label: 'Delete', className: 'bg-red/15 text-red' },
};

const HIDDEN = new Set(['passwordHash', 'createdAt', 'updatedAt', 'registeredAt', 'joinedAt']);

function show(value: unknown) {
  if (value === null || value === undefined) {
    return 'null';
  }
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }
  const text = String(value);
  return text.length > 40 ? `${text.slice(0, 40)}…` : text;
}

function changes(log: AuditLog) {
  const oldValue = log.oldValue ?? {};
  const newValue = log.newValue ?? {};
  if (log.action === 'UPDATE') {
    return Object.keys(newValue)
      .filter((key) => !HIDDEN.has(key) && JSON.stringify(oldValue[key]) !== JSON.stringify(newValue[key]))
      .slice(0, 3)
      .map((key) => ({ key, from: show(oldValue[key]), to: show(newValue[key]) }));
  }
  const source = log.action === 'DELETE' ? oldValue : newValue;
  const keys = Object.keys(source).filter((key) => !HIDDEN.has(key) && key !== 'id');
  const preferred = ['name', 'title', 'status', 'role', 'email', 'teamId', 'userId'];
  const picked = [...preferred.filter((key) => keys.includes(key)), ...keys.filter((key) => !preferred.includes(key))].slice(0, 2);
  return picked.map((key) => (log.action === 'DELETE' ? { key, from: show(source[key]), to: '-' } : { key, from: '-', to: show(source[key]) }));
}

function entityId(value: string | null) {
  if (!value) {
    return '-';
  }
  try {
    const parsed = JSON.parse(value);
    if (parsed && typeof parsed === 'object') {
      return Object.entries(parsed)
        .map(([key, item]) => `${key} ${item}`)
        .join(', ');
    }
  } catch {
    return value;
  }
  return value;
}

function isDate(value?: string) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
}

export default async function AuditLogsPage({ searchParams }: { searchParams: Promise<{ userId?: string; entity?: string; from?: string; to?: string; page?: string }> }) {
  const params = await searchParams;
  const userId = params.userId && /^\d+$/.test(params.userId) ? params.userId : undefined;
  const entity = params.entity || undefined;
  const from = isDate(params.from);
  const to = isDate(params.to);
  const page = Math.max(1, Number(params.page) || 1);
  const result = await api<Paginated<AuditLog>>('/audit-logs', {
    query: {
      userId,
      entity,
      from: from ? `${from}T00:00:00.000Z` : undefined,
      to: to ? `${to}T23:59:59.999Z` : undefined,
      page,
      limit: 12,
    },
  });
  const current = { userId, entity, from, to };

  return (
    <>
      <PageHeader title="Audit logs" subtitle="Every create, update and delete is saved automatically." />
      <AuditFilters values={current} />
      {params.userId && !userId && <Alert className="mb-6">User ID must be a number.</Alert>}
      {result.items.length === 0 ? (
        <EmptyState icon={<ScrollText className="h-8 w-8" />} title="No logs found" description="Nothing matches these filters." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full min-w-[980px] text-left">
            <thead>
              <tr className="bg-surface2 text-xs font-bold uppercase tracking-[0.08em] text-muted">
                <th className="px-5 py-3.5">Time</th>
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Action</th>
                <th className="px-5 py-3.5">Entity</th>
                <th className="px-5 py-3.5">Change</th>
                <th className="px-5 py-3.5">IP address</th>
              </tr>
            </thead>
            <tbody>
              {result.items.map((log) => {
                const action = ACTIONS[log.action] ?? { label: log.action, className: 'bg-muted/15 text-muted' };
                return (
                  <tr key={log.id} className="border-t border-line align-top">
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-text2">{formatDateTime(log.createdAt)}</td>
                    <td className="px-5 py-3">
                      {log.user ? (
                        <span className="flex items-center gap-2.5">
                          <Avatar name={log.user.name} seed={log.user.id} size={30} />
                          <span className="text-[13px] font-semibold">{log.user.name}</span>
                        </span>
                      ) : (
                        <span className="text-[13px] text-muted">System</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${action.className}`}>{action.label}</span>
                    </td>
                    <td className="px-5 py-4 text-[13px]">
                      <span className="font-semibold text-text2">{log.entity}</span> <span className="text-muted">#{entityId(log.entityId)}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        {changes(log).map((change) => (
                          <p key={change.key} className="flex flex-wrap items-center gap-1.5 text-xs">
                            <span className="text-[#FCA5A5]">
                              {change.key}: {change.from}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 text-muted" />
                            <span className="font-semibold text-[#86EFAC]">{change.to}</span>
                          </p>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-muted">{log.ipAddress ?? '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-6">
        <Pagination page={result.meta.page} totalPages={result.meta.totalPages} basePath="/admin/audit-logs" params={current} />
      </div>
    </>
  );
}
