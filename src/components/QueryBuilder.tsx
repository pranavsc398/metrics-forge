'use client';

import { Plus, Trash2, Filter } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  addRule,
  clearRules,
  removeRule,
  setLogic,
  updateRule,
} from '@/store/dashboardSlice';
import { FilterField, FilterOperator } from '@/lib/types';

// Dynamic AND/OR filter rule builder synced with Redux state
export function QueryBuilder() {
  const dispatch = useAppDispatch();
  const { logic, rules, role } = useAppSelector((s) => s.dashboard);
  const readOnly = role === 'viewer'; // Disables editing when RBAC role is Viewer

  return (
    <section className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4">
      {/* Header: AND/OR logic toggle + Clear/Add Rule buttons */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-emerald-400" />
          <h2 className="text-sm font-semibold">Custom Query Builder</h2>

          {/* AND / OR Combinator Toggle */}
          <div className="ml-2 flex rounded-md border border-zinc-800 bg-zinc-950 p-0.5 text-xs">
            <button
              disabled={readOnly}
              onClick={() => dispatch(setLogic('AND'))}
              className={`rounded px-2 py-0.5 ${
                logic === 'AND' ? 'bg-zinc-800 text-white' : 'text-zinc-400'
              }`}
            >
              AND
            </button>
            <button
              disabled={readOnly}
              onClick={() => dispatch(setLogic('OR'))}
              className={`rounded px-2 py-0.5 ${
                logic === 'OR' ? 'bg-zinc-800 text-white' : 'text-zinc-400'
              }`}
            >
              OR
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {rules.length > 0 && !readOnly && (
            <button
              onClick={() => dispatch(clearRules())}
              className="text-xs text-zinc-400 hover:text-zinc-100"
            >
              Clear all
            </button>
          )}
          <button
            disabled={readOnly}
            onClick={() => dispatch(addRule())}
            className="flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs font-medium hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" /> Add Rule
          </button>
        </div>
      </div>

      {/* Empty state message or list of editable filter rows */}
      {rules.length === 0 ? (
        <p className="text-xs text-zinc-500">
          {readOnly
            ? 'Viewer mode: filter editing is disabled.'
            : 'No active rules. Click "Add Rule" to slice transactions by amount, status, category, or customer.'}
        </p>
      ) : (
        <div className="space-y-2">
          {rules.map((rule) => (
            <div key={rule.id} className="flex flex-wrap items-center gap-2">
              {/* Field selector */}
              <select
                disabled={readOnly}
                value={rule.field}
                onChange={(e) =>
                  dispatch(updateRule({ ...rule, field: e.target.value as FilterField }))
                }
                className="rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs"
              >
                <option value="status">Status</option>
                <option value="category">Category</option>
                <option value="amount">Amount ($)</option>
                <option value="customer">Customer</option>
              </select>

              {/* Operator selector */}
              <select
                disabled={readOnly}
                value={rule.operator}
                onChange={(e) =>
                  dispatch(updateRule({ ...rule, operator: e.target.value as FilterOperator }))
                }
                className="rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs"
              >
                <option value="equals">equals</option>
                <option value="contains">contains</option>
                <option value="gt">greater than</option>
                <option value="lt">less than</option>
              </select>

              {/* Target value input */}
              <input
                disabled={readOnly}
                value={rule.value}
                onChange={(e) => dispatch(updateRule({ ...rule, value: e.target.value }))}
                placeholder="Value (e.g., succeeded, 2000)"
                className="min-w-[180px] flex-1 rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
              />

              {/* Remove rule button */}
              {!readOnly && (
                <button
                  onClick={() => dispatch(removeRule(rule.id))}
                  className="rounded p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-rose-400"
                  title="Remove rule"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}