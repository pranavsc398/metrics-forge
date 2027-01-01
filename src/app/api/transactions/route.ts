import { NextRequest, NextResponse } from 'next/server';
import { SEED_TRANSACTIONS } from '@/lib/mockData';
import { FilterRule, TenantId, Transaction } from '@/lib/types';

// Helper function that evaluates a single Query Builder rule against one transaction row
function matchesRule(tx: Transaction, rule: FilterRule): boolean {
  if (!rule.value.trim()) return true; // Ignore empty rules while user is still typing
  const rawVal = tx[rule.field];
  const target = rule.value.trim().toLowerCase();

  switch (rule.operator) {
    case 'equals':
      return String(rawVal).toLowerCase() === target;
    case 'contains':
      return String(rawVal).toLowerCase().includes(target);
    case 'gt':
      return Number(rawVal) > Number(target);
    case 'lt':
      return Number(rawVal) < Number(target);
    default:
      return true;
  }
}

// GET /api/transactions — Server-side filtering, sorting, KPI aggregation & pagination
export async function GET(req: NextRequest) {
  // Simulates realistic network latency so skeleton/fetching states are visible
  await new Promise((r) => setTimeout(r, 350));

  // Extract query parameters sent by TanStack Query
  const { searchParams } = new URL(req.url);
  const tenantId = (searchParams.get('tenantId') as TenantId) || 'acme-corp';
  const logic = searchParams.get('logic') === 'OR' ? 'OR' : 'AND';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const pageSize = Math.max(1, Math.min(50, Number(searchParams.get('pageSize') || 10)));
  const sortBy = (searchParams.get('sortBy') as keyof Transaction) || 'createdAt';
  const sortDir = searchParams.get('sortDir') === 'asc' ? 'asc' : 'desc';

  // Safely parse the JSON-encoded array of Query Builder rules
  let rules: FilterRule[] = [];
  try {
    const rawRules = searchParams.get('rules');
    if (rawRules) rules = JSON.parse(rawRules);
  } catch {
    rules = [];
  }

  // 1. Multi-tenant isolation: only include rows belonging to the active tenant
  let filtered = SEED_TRANSACTIONS.filter((tx) => tx.tenantId === tenantId);

  // 2. Custom Query Builder filtering using AND (every) or OR (some) logic
  if (rules.length > 0) {
    filtered = filtered.filter((tx) =>
      logic === 'AND'
        ? rules.every((r) => matchesRule(tx, r))
        : rules.some((r) => matchesRule(tx, r))
    );
  }

  // 3. Server-side sorting (handles numeric vs. string comparisons)
  filtered.sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];
    const cmp =
      typeof aVal === 'number' && typeof bVal === 'number'
        ? aVal - bVal
        : String(aVal).localeCompare(String(bVal));
    return sortDir === 'asc' ? cmp : -cmp;
  });

  // 4. KPI aggregation computed across the full filtered dataset (not just the current page)
  const total = filtered.length;
  const grossVolume = filtered.reduce((sum, tx) => sum + tx.amount, 0);
  const succeededCount = filtered.filter((tx) => tx.status === 'succeeded').length;
  const failedCount = filtered.filter((tx) => tx.status === 'failed').length;
  const successRate = total > 0 ? Math.round((succeededCount / total) * 100) : 0;
  const avgTicket = total > 0 ? Math.round(grossVolume / total) : 0;

  // 5. Server-side pagination slice
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return NextResponse.json({
    items,
    total,
    page,
    pageSize,
    totalPages,
    metrics: { grossVolume, successRate, avgTicket, failedCount },
  });
}