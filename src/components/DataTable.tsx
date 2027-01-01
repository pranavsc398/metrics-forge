'use client';

import { ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTransactionsQuery } from '@/hooks/useTransactions';
import { useAppDispatch, useAppSelector } from '@/store';
import { setPage, toggleSort } from '@/store/dashboardSlice';
import { TxStatus } from '@/lib/types';

// Maps each transaction status to its Tailwind badge color
const STATUS_BADGE: Record<TxStatus, string> = {
  succeeded: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  pending: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  failed: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  refunded: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30',
};

// Server-paginated, sortable data table powered by TanStack Query + Redux
export function DataTable() {
  const dispatch = useAppDispatch();
  const { sortBy, sortDir } = useAppSelector((s) => s.dashboard);
  const { data, isLoading, isFetching, isError } = useTransactionsQuery();

  if (isError) {
    return (
      <div className="rounded-xl border border-rose-900/50 bg-rose-950/30 p-6 text-center text-sm text-rose-300">
        Failed to fetch transactions. Please retry.
      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900/30">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          {/* Table Headers with clickable sort buttons */}
          <thead className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase text-zinc-400">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">
                <button
                  onClick={() => dispatch(toggleSort('customer'))}
                  className="flex items-center gap-1 hover:text-white"
                >
                  Customer <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  onClick={() => dispatch(toggleSort('amount'))}
                  className="flex items-center gap-1 hover:text-white"
                >
                  Amount <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  onClick={() => dispatch(toggleSort('status'))}
                  className="flex items-center gap-1 hover:text-white"
                >
                  Status <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Region</th>
              <th className="px-4 py-3">
                <button
                  onClick={() => dispatch(toggleSort('createdAt'))}
                  className="flex items-center gap-1 hover:text-white"
                >
                  Date ({sortBy === 'createdAt' ? sortDir : 'desc'}) <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
            </tr>
          </thead>

          {/* Table Body: dims slightly during background refetches (isFetching) */}
          <tbody className={`divide-y divide-zinc-800/60 ${isFetching ? 'opacity-60 transition' : ''}`}>
            {isLoading ? (
              // Initial loading skeleton rows
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>
                  <td colSpan={7} className="px-4 py-3">
                    <div className="h-5 w-full animate-pulse rounded bg-zinc-800/60" />
                  </td>
                </tr>
              ))
            ) : !data?.items.length ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-xs text-zinc-500">
                  No transactions match your current query rules.
                </td>
              </tr>
            ) : (
              data.items.map((tx) => (
                <tr key={tx.id} className="hover:bg-zinc-900/50">
                  <td className="px-4 py-3 font-mono text-xs text-zinc-400">{tx.id}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-zinc-100">{tx.customer}</div>
                    <div className="text-xs text-zinc-500">{tx.email}</div>
                  </td>
                  <td className="px-4 py-3 font-medium tabular-nums">
                    ${tx.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded border px-2 py-0.5 text-[11px] font-medium capitalize ${STATUS_BADGE[tx.status]}`}
                    >
                      {tx.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs capitalize text-zinc-300">{tx.category}</td>
                  <td className="px-4 py-3 text-xs text-zinc-400">{tx.region}</td>
                  <td className="px-4 py-3 text-xs text-zinc-400">
                    {new Date(tx.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer (Prev / Next buttons + current page indicator) */}
      {data && (
        <div className="flex items-center justify-between border-t border-zinc-800 px-4 py-3 text-xs text-zinc-400">
          <span>
            Showing <strong className="text-zinc-200">{data.items.length}</strong> of{' '}
            <strong className="text-zinc-200">{data.total}</strong> transactions
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={data.page <= 1}
              onClick={() => dispatch(setPage(data.page - 1))}
              className="flex items-center gap-1 rounded border border-zinc-800 px-2.5 py-1 hover:bg-zinc-800 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <span>
              Page {data.page} / {data.totalPages}
            </span>
            <button
              disabled={data.page >= data.totalPages}
              onClick={() => dispatch(setPage(data.page + 1))}
              className="flex items-center gap-1 rounded border border-zinc-800 px-2.5 py-1 hover:bg-zinc-800 disabled:opacity-40"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}