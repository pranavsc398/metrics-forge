import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { FilterRule, Role, TenantId } from '@/lib/types';

// Holds all client-side query configuration, RBAC mode, sorting, and pagination state
interface DashboardState {
  tenantId: TenantId;                                        // Active workspace (acme-corp / nova-pay)
  role: Role;                                                // Active RBAC preview role (admin / editor / viewer)
  logic: 'AND' | 'OR';                                       // Boolean combinator for Query Builder rules
  rules: FilterRule[];                                       // Dynamic list of filter rules
  page: number;                                              // Current table page number
  pageSize: number;                                          // Rows per page
  sortBy: 'createdAt' | 'amount' | 'customer' | 'status';    // Active sort column
  sortDir: 'asc' | 'desc';                                   // Active sort direction
}

const initialState: DashboardState = {
  tenantId: 'acme-corp',
  role: 'admin',
  logic: 'AND',
  rules: [],
  page: 1,
  pageSize: 10,
  sortBy: 'createdAt',
  sortDir: 'desc',
};

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    // Switches active tenant and resets to page 1 so user doesn't land on an empty page
    setTenant: (state, action: PayloadAction<TenantId>) => {
      state.tenantId = action.payload;
      state.page = 1;
    },

    // Updates RBAC role (used by TopBar and QueryBuilder to enable/disable controls)
    setRole: (state, action: PayloadAction<Role>) => {
      state.role = action.payload;
    },

    // Switches Query Builder between AND / OR matching and resets pagination
    setLogic: (state, action: PayloadAction<'AND' | 'OR'>) => {
      state.logic = action.payload;
      state.page = 1;
    },

    // Appends a new default filter rule to the Query Builder
    addRule: (state) => {
      state.rules.push({
        id: String(Date.now()),
        field: 'status',
        operator: 'equals',
        value: 'succeeded',
      });
      state.page = 1;
    },

    // Updates an existing rule's field, operator, or value in place
    updateRule: (state, action: PayloadAction<FilterRule>) => {
      const idx = state.rules.findIndex((r) => r.id === action.payload.id);
      if (idx !== -1) state.rules[idx] = action.payload;
      state.page = 1;
    },

    // Removes a single filter rule by ID
    removeRule: (state, action: PayloadAction<string>) => {
      state.rules = state.rules.filter((r) => r.id !== action.payload);
      state.page = 1;
    },

    // Clears all active filter rules at once
    clearRules: (state) => {
      state.rules = [];
      state.page = 1;
    },

    // Changes the active pagination page
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },

    // Toggles sort direction on the same column, or switches to a new column (descending)
    toggleSort: (state, action: PayloadAction<DashboardState['sortBy']>) => {
      if (state.sortBy === action.payload) {
        state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortBy = action.payload;
        state.sortDir = 'desc';
      }
      state.page = 1;
    },
  },
});

export const {
  setTenant,
  setRole,
  setLogic,
  addRule,
  updateRule,
  removeRule,
  clearRules,
  setPage,
  toggleSort,
} = dashboardSlice.actions;

export default dashboardSlice.reducer;