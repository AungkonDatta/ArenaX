'use client';

import { useRouter } from 'next/navigation';
import { Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/field';

const ENTITIES = ['users', 'games', 'tournaments', 'teams', 'team_members', 'tournament_registrations', 'matches', 'standings'];

export function AuditFilters({ values }: { values: { userId?: string; entity?: string; from?: string; to?: string } }) {
  const router = useRouter();
  return (
    <form
      key={JSON.stringify(values)}
      className="mb-6 grid gap-4 md:grid-cols-[160px_220px_180px_180px_auto_auto] md:items-end"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const query = new URLSearchParams();
        for (const key of ['userId', 'entity', 'from', 'to']) {
          const value = data.get(key)?.toString().trim();
          if (value) {
            query.set(key, value);
          }
        }
        const text = query.toString();
        router.push(text ? `/admin/audit-logs?${text}` : '/admin/audit-logs');
      }}
    >
      <Input label="User ID" name="userId" inputMode="numeric" placeholder="Any user" defaultValue={values.userId} />
      <Select label="Entity" name="entity" defaultValue={values.entity ?? ''}>
        <option value="">All entities</option>
        {ENTITIES.map((entity) => (
          <option key={entity} value={entity}>
            {entity}
          </option>
        ))}
      </Select>
      <Input label="From" name="from" type="date" defaultValue={values.from} />
      <Input label="To" name="to" type="date" defaultValue={values.to} />
      <Button type="submit" icon={<Filter className="h-4 w-4" />}>
        Filter
      </Button>
      <Button type="button" variant="ghost" icon={<X className="h-4 w-4" />} onClick={() => router.push('/admin/audit-logs')}>
        Clear
      </Button>
    </form>
  );
}
