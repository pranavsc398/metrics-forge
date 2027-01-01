import { TopBar } from '@/components/TopBar';
import { MetricsCards } from '@/components/MetricsCards';
import { QueryBuilder } from '@/components/QueryBuilder';
import { DataTable } from '@/components/DataTable';

// Main dashboard route assembling the TopBar, KPI cards, Query Builder, and Data Table
export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <TopBar />
      <main className="mx-auto max-w-7xl space-y-5 p-6">
        <MetricsCards />
        <QueryBuilder />
        <DataTable />
      </main>
    </div>
  );
}