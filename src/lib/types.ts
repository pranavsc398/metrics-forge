// Defines the Role-Based Access Control (RBAC) levels for the dashboard
export type Role = 'admin' | 'editor' | 'viewer';

// Defines the isolated workspaces (multi-tenant identifiers)
export type TenantId = 'acme-corp' | 'nova-pay';

// Allowed payment statuses for transactions and status badges
export type TxStatus = 'succeeded' | 'pending' | 'failed' | 'refunded';

// Allowed transaction categories for filtering and display
export type TxCategory = 'subscription' | 'usage' | 'enterprise' | 'payout';

// Fields the user is allowed to filter on in the Custom Query Builder
export type FilterField = 'amount' | 'status' | 'category' | 'customer';

// Supported comparison operators in the Custom Query Builder
export type FilterOperator = 'equals' | 'contains' | 'gt' | 'lt';

// Structure of a single filter condition created in the Query Builder UI
export interface FilterRule {
  id: string;
  field: FilterField;
  operator: FilterOperator;
  value: string;
}

// Data shape of a single FinTech transaction row
export interface Transaction {
  id: string;
  tenantId: TenantId;
  customer: string;
  email: string;
  amount: number; // in USD
  status: TxStatus;
  category: TxCategory;
  region: string;
  createdAt: string;
}

// Response shape returned by GET /api/transactions (rows + pagination + computed KPIs)
export interface DashboardResponse {
  items: Transaction[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  metrics: {
    grossVolume: number;
    successRate: number;
    avgTicket: number;
    failedCount: number;
  };
}