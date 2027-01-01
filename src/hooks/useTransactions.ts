'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { DashboardResponse } from '@/lib/types';
import { useAppSelector } from '@/store';

// Connects Redux query parameters directly to TanStack Query server fetching
export function useTransactionsQuery() {
  const { tenantId, logic, rules, page, pageSize, sortBy, sortDir } =
    useAppSelector((s) => s.dashboard);

  return useQuery<DashboardResponse>({
    // Query key includes every filter/sort/page value so changes trigger automatic refetches & caching
    queryKey: ['transactions', { tenantId, logic, rules, page, pageSize, sortBy, sortDir }],
    // Receives AbortSignal so rapid filter changes automatically cancel stale in-flight requests
    queryFn: async ({ signal }) => {
      const params = new URLSearchParams({
        tenantId,
        logic,
        page: String(page),
        pageSize: String(pageSize),
        sortBy,
        sortDir,
        rules: JSON.stringify(rules),
      });

      const res = await fetch(`/api/transactions?${params.toString()}`, { signal });
      if (!res.ok) throw new Error('Failed to load transactions');
      return res.json();
    },
    // Keeps previous table rows visible while the next page loads (prevents UI flicker)
    placeholderData: keepPreviousData,
    staleTime: 20_000, // Cache stays fresh for 20 seconds
  });
}