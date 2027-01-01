'use client';

import { Download, Shield, Building2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store';
import { setRole, setTenant } from '@/store/dashboardSlice';
import { useTransactionsQuery } from '@/hooks/useTransactions';
import { Role, TenantId } from '@/lib/types';

// Sticky header containing branding, Multi-Tenant switcher, RBAC Role selector, and CSV Export
export function TopBar() {
  const dispatch = useAppDispatch();
  const { tenantId, role } = useAppSelector((s) => s.dashboard);
  const { data } = useTransactionsQuery();

  // RBAC check: only Admin and Editor roles are allowed to export data
  const canExport = role === 'admin' || role === 'editor';

  // Converts the current page of transactions into a downloadable CSV file in the browser
  const handleExportCsv = () => {
    if (!data?.items?.length) return;
    const headers = ['ID', 'Customer', 'Email', 'Amount', 'Status', 'Category', 'Region', 'Date'];
    const rows = data.items.map((tx) =>
      [tx.id, `"${tx.customer}"`, tx.email, tx.amount, tx.status, tx.category, tx.region, tx.createdAt].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${tenantId}-transactions-page-${data.page}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 bg-zinc-950/90 px-6 py-4 backdrop-blur">
      {/* Brand Title */}
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 font-bold text-white">
          MF
        </div>
        <div>
          <h1 className="text-base font-semibold leading-tight">MetricsForge</h1>
          <p className="text-xs text-zinc-500">Multi-Tenant FinTech Analytics</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Tenant Switcher (changes Redux tenantId, triggering fresh API query) */}
        <label className="flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-300">
          <Building2 className="h-3.5 w-3.5 text-zinc-500" />
          <select
            value={tenantId}
            onChange={(e) => dispatch(setTenant(e.target.value as TenantId))}
            className="bg-transparent focus:outline-none"
          >
            <option value="acme-corp" className="bg-zinc-900">Acme Corp</option>
            <option value="nova-pay" className="bg-zinc-900">Nova Pay</option>
          </select>
        </label>

        {/* RBAC Role Preview Dropdown */}
        <label className="flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-300">
          <Shield className="h-3.5 w-3.5 text-zinc-500" />
          <select
            value={role}
            onChange={(e) => dispatch(setRole(e.target.value as Role))}
            className="bg-transparent focus:outline-none"
          >
            <option value="admin" className="bg-zinc-900">Role: Admin</option>
            <option value="editor" className="bg-zinc-900">Role: Editor</option>
            <option value="viewer" className="bg-zinc-900">Role: Viewer</option>
          </select>
        </label>

        {/* CSV Export Button (disabled in Viewer mode) */}
        <button
          onClick={handleExportCsv}
          disabled={!canExport}
          title={canExport ? 'Export current page to CSV' : 'Viewers cannot export data'}
          className="flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
        >
          <Download className="h-3.5 w-3.5" /> Export CSV
        </button>
      </div>
    </header>
  );
}