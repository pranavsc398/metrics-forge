'use client';

import { DollarSign, CheckCircle2, TrendingUp, AlertTriangle } from 'lucide-react';
import { useTransactionsQuery } from '@/hooks/useTransactions';

// Displays the 4 server-aggregated KPI summary cards with loading skeletons
export function MetricsCards() {
  const { data, isLoading } = useTransactionsQuery();
  const metrics = data?.metrics;

  // Maps server metrics into display cards with icons and colors
  const cards = [
    {
      label: 'Gross Volume',
      value: metrics ? `$${metrics.grossVolume.toLocaleString()}` : '$0',
      icon: DollarSign,
      color: 'text-emerald-400',
    },
    {
      label: 'Success Rate',
      value: metrics ? `${metrics.successRate}%` : '0%',
      icon: CheckCircle2,
      color: 'text-sky-400',
    },
    {
      label: 'Avg. Ticket Size',
      value: metrics ? `$${metrics.avgTicket.toLocaleString()}` : '$0',
      icon: TrendingUp,
      color: 'text-indigo-400',
    },
    {
      label: 'Failed Transactions',
      value: metrics ? String(metrics.failedCount) : '0',
      icon: AlertTriangle,
      color: 'text-rose-400',
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-4"
          >
            <div className="mb-2 flex items-center justify-between text-xs text-zinc-400">
              <span>{card.label}</span>
              <Icon className={`h-4 w-4 ${card.color}`} />
            </div>
            {/* Skeleton bar while initial data loads */}
            {isLoading ? (
              <div className="h-7 w-24 animate-pulse rounded bg-zinc-800" />
            ) : (
              <p className="text-2xl font-semibold tracking-tight text-zinc-100">
                {card.value}
              </p>
            )}
          </div>
        );
      })}
    </section>
  );
}