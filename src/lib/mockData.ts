import { TenantId, Transaction, TxCategory, TxStatus } from './types';

// Sample enterprise customers used to generate realistic rows
const CUSTOMERS = [
  ['Stripe Labs', 'billing@stripelabs.io'],
  ['Vercel Enterprise', 'ap@vercel.dev'],
  ['Linear Systems', 'finance@linear.app'],
  ['Figma Design Co', 'accounts@figma.co'],
  ['Notion Workspace', 'billing@notion.so'],
  ['Datadog Cloud', 'invoices@datadog.io'],
  ['Cloudflare Edge', 'finance@cloudflare.net'],
  ['Supabase Inc', 'ops@supabase.io'],
];

const REGIONS = ['US-East', 'US-West', 'EU-Central', 'APAC'];
// Repeated 'succeeded' entries skew the mock data toward realistic payment success rates
const STATUSES: TxStatus[] = ['succeeded', 'succeeded', 'succeeded', 'pending', 'failed', 'refunded'];
const CATEGORIES: TxCategory[] = ['subscription', 'usage', 'enterprise', 'payout'];

// Deterministic seed generator so data stays identical across server refreshes
export function generateSeedTransactions(): Transaction[] {
  const rows: Transaction[] = [];
  const tenants: TenantId[] = ['acme-corp', 'nova-pay'];

  // Generates 120 transactions split evenly across the two tenants
  for (let i = 1; i <= 120; i++) {
    const tenantId = tenants[i % 2];
    const [customer, email] = CUSTOMERS[i % CUSTOMERS.length];
    const status = STATUSES[(i * 7) % STATUSES.length];
    const category = CATEGORIES[(i * 3) % CATEGORIES.length];
    const region = REGIONS[(i * 5) % REGIONS.length];

    // Scales transaction amounts realistically based on category
    const baseAmount = category === 'enterprise' ? 4500 : category === 'payout' ? 1200 : 180;
    const amount = Math.round(baseAmount + ((i * 173) % 1400));

    rows.push({
      id: `TXN-${String(1000 + i)}`,
      tenantId,
      customer: `${customer} ${i % 3 === 0 ? 'Global' : 'HQ'}`,
      email,
      amount,
      status,
      category,
      region,
      createdAt: new Date(Date.now() - i * 3600_000 * 6).toISOString(),
    });
  }

  return rows;
}

export const SEED_TRANSACTIONS = generateSeedTransactions();