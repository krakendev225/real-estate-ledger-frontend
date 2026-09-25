import React from 'react';
import {
  Building2,
  Plus,
  ArrowRight,
  TrendingUp,
  Banknote,
  Layers
} from 'lucide-react';
import { translations } from '../i18n/translations';

export default function DashboardView({
  sites = [],
  accounts = [],
  payments = [],
  expenses = [],
  summaryMetrics = null,
  onSelectSite,
  onSelectAccount,
  onNavigateTab,
  onOpenNewExpense,
  onOpenPayment,
  onOpenNewSite,
  lang = 'en',
  currentUser
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';
  const isAdmin = currentUser?.role === 'admin';

  // 1. PRIMARY KPI CALCULATIONS (Presentation-only sums of authoritative backend Site fields)
  const activeSites = sites.filter(s => s.status !== 'inactive');
  const totalCost = sites.reduce((sum, s) => sum + (Number(s.totalCost ?? s.totalSpent ?? 0)), 0);
  const totalPaid = sites.reduce((sum, s) => sum + (Number(s.paidAmount ?? s.totalPaid ?? 0)), 0);
  const pendingPayment = sites.reduce((sum, s) => sum + (Number(s.pendingPayment ?? s.totalBaqaya ?? 0)), 0);

  // 2. KHATA METRICS (Direct backend Khata balance presentation)
  const outstandingParties = accounts
    .filter(a => Number(a.currentBaqaya || 0) > 0)
    .sort((a, b) => Number(b.currentBaqaya || 0) - Number(a.currentBaqaya || 0));
  const totalKhataOutstanding = outstandingParties.reduce((sum, a) => sum + Number(a.currentBaqaya || 0), 0);

  // 3. RECENT DATA SLICES (Read-Only)
  const recentSites = sites.slice(0, 5);
  const recentExpensesList = expenses.slice(0, 5);
  const recentPaymentsList = payments.slice(0, 5);
  const topKhataParties = outstandingParties.slice(0, 5);

  // 4. FINANCIAL OUTFLOW METRICS (Directly from backend Summary Metrics API)
  const cashOutflow = Number(summaryMetrics?.totalCashExpenses ?? 0);
  const bankOutflow = Number(summaryMetrics?.totalPaymentsMade ?? 0);
  const totalOutflow = Number(summaryMetrics?.totalOutflow ?? (cashOutflow + bankOutflow));

  const fmt = (n) => Number(n || 0).toLocaleString('en-PK');

  return (
    <div className="space-y-6">
      {/* 1. Header Banner & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
        <div>
          <h1 className={`text-[26px] font-semibold text-ink tracking-tight ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
            {isUrdu ? "ڈیش بورڈ" : "Dashboard"}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            {isUrdu
              ? "تعمیراتی سائٹس، اخراجات، ادائیگیاں اور کھاتوں کا جائزہ"
              : "Business overview across sites, expenses, payments and Khatas"}
          </p>
        </div>

        {/* Quick Actions (Admin Only) */}
        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onOpenNewSite}
              className="px-3 py-1.5 bg-surface text-ink border border-erp-border hover:bg-concrete text-xs font-medium rounded-md shadow-xs transition-colors"
            >
              {t.addSite || "+ Add Site"}
            </button>
            <button
              onClick={() => onOpenPayment()}
              className="px-3 py-1.5 bg-surface text-ink border border-erp-border hover:bg-concrete text-xs font-medium rounded-md shadow-xs transition-colors"
            >
              {t.recordPayment || "+ Record Payment"}
            </button>
            <button
              onClick={() => onOpenNewExpense()}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-registry text-white text-xs font-semibold rounded-md shadow-xs hover:bg-registry-hover transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.newExpense || "+ New Entry"}</span>
            </button>
          </div>
        )}
      </div>

      {/* 2. FINANCIAL KPI CARDS GRID */}
      <div className="space-y-4">
        {/* Section 2A: COSTS / OUTGOING (PROJECT SITES & KHATAS) */}
        <div>
          <div className="text-[10px] font-bold tracking-wider uppercase text-red-800 mb-2 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-600 inline-block"></span>
            Costs / Outgoing (Project Sites & Khatas)
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-surface p-4 rounded-erp border border-erp-border/80 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase text-ink-light tracking-wider">
                  Active Project Sites
                </span>
                <Building2 className="w-4 h-4 text-ink-muted" />
              </div>
              <div className="text-[24px] font-semibold text-ink tabular-nums tracking-tight mt-2">
                {activeSites.length}
              </div>
            </div>

            <div className="bg-surface p-4 rounded-erp border border-erp-border/80 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase text-ink-light tracking-wider">
                  Total Project Cost
                </span>
                <TrendingUp className="w-4 h-4 text-ink-muted" />
              </div>
              <div className="text-[24px] font-semibold text-ink tabular-nums tracking-tight mt-2">
                Rs. {fmt(totalCost)}
              </div>
            </div>

            <div className="bg-surface p-4 rounded-erp border border-erp-border/80 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase text-ink-light tracking-wider">
                  Total Project Paid
                </span>
                <Banknote className="w-4 h-4 text-ink-muted" />
              </div>
              <div className="text-[24px] font-semibold text-ink tabular-nums tracking-tight mt-2">
                Rs. {fmt(totalPaid)}
              </div>
            </div>

            <div className="bg-surface p-4 rounded-erp border border-erp-border/80 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase text-ink-light tracking-wider">
                  Pending Site Clearance
                </span>
                <Layers className="w-4 h-4 text-ink-muted" />
              </div>
              <div className="text-[24px] font-semibold text-ink tabular-nums tracking-tight mt-2">
                Rs. {fmt(pendingPayment)}
              </div>
            </div>
          </div>
        </div>

        {/* Section 2B: EARNINGS / INCOMING (SUPPLY AND SERVICES) */}
        <div>
          <div className="text-[10px] font-bold tracking-wider uppercase text-emerald-800 mb-2 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block"></span>
            Earnings / Incoming (Supply and Services)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-emerald-50/30 p-4 rounded-erp border border-emerald-100 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] font-semibold uppercase text-emerald-800 tracking-wider">
                Total Billed Revenue
              </span>
              <div className="text-[22px] font-bold text-emerald-900 tabular-nums tracking-tight mt-2">
                Rs. {fmt(summaryMetrics?.totalSupplyBilled ?? 0)}
              </div>
            </div>

            <div className="bg-emerald-50/60 p-4 rounded-erp border border-emerald-200 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] font-semibold uppercase text-emerald-800 tracking-wider">
                Total Receipts Received
              </span>
              <div className="text-[22px] font-bold text-emerald-700 tabular-nums tracking-tight mt-2">
                Rs. {fmt(summaryMetrics?.totalSupplyReceived ?? 0)}
              </div>
            </div>

            <div className="bg-amber-50/50 p-4 rounded-erp border border-amber-200 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] font-semibold uppercase text-amber-800 tracking-wider">
                Pending Receipt Receivable
              </span>
              <div className="text-[22px] font-bold text-amber-800 tabular-nums tracking-tight mt-2">
                Rs. {fmt(summaryMetrics?.totalPendingReceipt ?? 0)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. CONSTRUCTION SITES OVERVIEW TABLE */}
      <div className="bg-surface rounded-erp border border-erp-border/80 overflow-hidden shadow-xs">
        <div className="px-4 py-3 border-b border-erp-border/60 flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-ink">Construction Sites</h2>
          <button
            onClick={() => onNavigateTab('sites')}
            className="text-xs font-semibold text-registry hover:underline inline-flex items-center gap-1"
          >
            <span>View all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[600px]">
            <thead>
              <tr className="text-ink-muted border-b border-erp-border/60 font-semibold text-[10px] uppercase tracking-wider bg-workspace/40">
                <th className="py-2.5 px-4">Site Name</th>
                <th className="py-2.5 px-4 text-right">Total Cost</th>
                <th className="py-2.5 px-4 text-right">Paid</th>
                <th className="py-2.5 px-4 text-right">Pending</th>
                <th className="py-2.5 px-4 text-center w-28">Status</th>
                <th className="py-2.5 px-4 text-right w-20">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-erp-border/60">
              {recentSites.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-6 text-center text-ink-muted italic">
                    No active sites found.
                  </td>
                </tr>
              ) : (
                recentSites.map(site => {
                  const sCost = Number(site.totalCost ?? site.totalSpent ?? 0);
                  const sPaid = Number(site.paidAmount ?? site.totalPaid ?? 0);
                  const sPending = Number(site.pendingPayment ?? site.totalBaqaya ?? 0);

                  return (
                    <tr
                      key={site.id}
                      onClick={() => onSelectSite(site.id)}
                      className="hover:bg-workspace/60 cursor-pointer transition-colors group"
                    >
                      <td className="py-3 px-4 text-[13px] font-semibold text-ink group-hover:text-registry transition-colors">
                        <div>{site.name}</div>
                        {site.location && (
                          <div className="text-[11px] text-ink-muted font-normal">{site.location}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right text-[13px] font-medium text-ink tabular-nums">
                        Rs. {fmt(sCost)}
                      </td>
                      <td className="py-3 px-4 text-right text-[13px] font-medium text-ink tabular-nums">
                        Rs. {fmt(sPaid)}
                      </td>
                      <td className="py-3 px-4 text-right text-[13px] font-medium text-ink tabular-nums">
                        Rs. {fmt(sPending)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-concrete text-ink border border-erp-border/60">
                          {site.status || 'Active'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectSite(site.id);
                          }}
                          className="px-2.5 py-1 bg-surface border border-erp-border hover:border-registry hover:bg-registry hover:text-white rounded text-[11px] font-medium transition-colors inline-flex items-center gap-1"
                        >
                          <span>Open</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. TWO-COLUMN GRID: RECENT EXPENSES & RECENT PAYMENTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Site Expenses */}
        <div className="bg-surface rounded-erp border border-erp-border/80 overflow-hidden shadow-xs flex flex-col justify-between">
          <div>
            <div className="px-4 py-3 border-b border-erp-border/60 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-ink">Recent Expenses</h2>
              <button
                onClick={() => onNavigateTab('sites')}
                className="text-xs font-semibold text-registry hover:underline inline-flex items-center gap-1"
              >
                <span>View Ledger</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[420px]">
                <thead>
                  <tr className="text-ink-muted border-b border-erp-border/60 font-semibold text-[10px] uppercase tracking-wider bg-workspace/40">
                    <th className="py-2.5 px-3 w-24">Date</th>
                    <th className="py-2.5 px-3">Site / Category</th>
                    <th className="py-2.5 px-3">Vendor / Party</th>
                    <th className="py-2.5 px-3 text-right">Amount</th>
                    <th className="py-2.5 px-3 text-center w-28">Payment Mode</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-erp-border/60">
                  {recentExpensesList.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-6 text-center text-ink-muted italic">
                        No recent expenses.
                      </td>
                    </tr>
                  ) : (
                    recentExpensesList.map(exp => (
                      <tr key={exp.id} className="hover:bg-workspace/60 transition-colors">
                        <td className="py-2.5 px-3 font-medium text-ink-muted whitespace-nowrap tabular-nums text-[11px]">
                          {exp.date}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <div className="font-semibold text-ink text-[13px]">{exp.siteName}</div>
                          <div className="text-[11px] text-ink-muted">{exp.category}</div>
                        </td>
                        <td className="py-2.5 px-3 font-medium text-ink max-w-[130px] truncate text-[12px]">
                          {exp.party || exp.accountName || "Vendor"}
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-ink tabular-nums text-[13px]">
                          Rs. {fmt(exp.amount)}
                        </td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-concrete text-ink border border-erp-border/60">
                            {exp.paymentMode === 'cash' ? 'Cash' : 'Credit'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Recent Payments (Activity List Style) */}
        <div className="bg-surface rounded-erp border border-erp-border/80 overflow-hidden shadow-xs flex flex-col justify-between">
          <div>
            <div className="px-4 py-3 border-b border-erp-border/60 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-ink">Recent Payments</h2>
              <button
                onClick={() => onNavigateTab('payments')}
                className="text-xs font-semibold text-registry hover:underline inline-flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-erp-border/60">
              {recentPaymentsList.length === 0 ? (
                <div className="py-6 text-center text-ink-muted text-xs italic">
                  No recent payments recorded.
                </div>
              ) : (
                recentPaymentsList.map(pay => (
                  <div
                    key={pay.id}
                    onClick={() => pay.accountId && onSelectAccount(pay.accountId)}
                    className={`py-2.5 px-4 flex items-center justify-between hover:bg-workspace/60 transition-colors ${pay.accountId ? 'cursor-pointer' : ''}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="text-[11px] font-medium text-ink-muted w-20 shrink-0 tabular-nums">
                        {pay.date}
                      </div>
                      <div className="min-w-0 truncate">
                        <div className="text-[13px] font-semibold text-ink truncate">{pay.partyName}</div>
                        <div className="text-[11px] text-ink-muted truncate">{pay.siteName || "Party Khata"}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 ml-2">
                      <div className="text-[13px] font-semibold text-ink tabular-nums">
                        Rs. {fmt(pay.amount)}
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-concrete border border-erp-border/60 text-ink-muted">
                        {pay.paymentMethod || 'Cash'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 5. TWO-COLUMN GRID: KHATA SNAPSHOT & FINANCIAL SNAPSHOT */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Khata Snapshot */}
        <div className="bg-surface rounded-erp border border-erp-border/80 overflow-hidden shadow-xs flex flex-col justify-between">
          <div>
            <div className="px-4 py-3 border-b border-erp-border/60 flex items-center justify-between">
              <div>
                <h2 className="text-[15px] font-semibold text-ink">Supplier Khatas</h2>
                <p className="text-[11px] text-ink-muted mt-0.5">
                  {accounts.length} {accounts.length === 1 ? 'Khata' : 'Khatas'} • Rs. {fmt(totalKhataOutstanding)} Outstanding
                </p>
              </div>
              <button
                onClick={() => onNavigateTab('khatas')}
                className="text-xs font-semibold text-registry hover:underline inline-flex items-center gap-1"
              >
                <span>View Khatas</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {topKhataParties.length === 0 ? (
              <div className="p-4 text-xs text-ink-muted italic">
                No outstanding Khata balances
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse min-w-[360px]">
                  <thead>
                    <tr className="text-ink-muted border-b border-erp-border/60 font-semibold text-[10px] uppercase tracking-wider bg-workspace/40">
                      <th className="py-2.5 px-3">Party Name</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3 text-right">Outstanding Baqaya</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-erp-border/60">
                    {topKhataParties.map(acc => (
                      <tr
                        key={acc.id}
                        onClick={() => onSelectAccount(acc.id)}
                        className="hover:bg-workspace/60 cursor-pointer transition-colors group"
                      >
                        <td className="py-2.5 px-3 text-[13px] font-semibold text-ink group-hover:text-registry transition-colors">
                          {acc.name}
                        </td>
                        <td className="py-2.5 px-3 text-ink-muted">
                          <span className="px-2 py-0.5 rounded text-[10px] bg-concrete border border-erp-border/60">
                            {acc.category}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right text-[13px] font-medium text-ink tabular-nums">
                          Rs. {fmt(acc.currentBaqaya)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Financial Snapshot */}
        <div className="bg-surface rounded-erp border border-erp-border/80 p-4 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-erp-border/60 mb-3">
              <h2 className="text-[15px] font-semibold text-ink">Financial Snapshot</h2>
              <button
                onClick={() => onNavigateTab('reports')}
                className="text-xs font-semibold text-registry hover:underline inline-flex items-center gap-1"
              >
                <span>View Reports</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div>
              <span className="text-[10px] font-semibold text-ink-light uppercase tracking-wider block">
                Total Disbursed
              </span>
              <div className="text-[24px] font-semibold text-ink tabular-nums tracking-tight mt-1 mb-4">
                Rs. {fmt(totalOutflow)}
              </div>

              <div className="space-y-2.5 text-xs border-t border-erp-border/60 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">Cash</span>
                  <span className="font-medium text-ink tabular-nums">Rs. {fmt(cashOutflow)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">Bank / Payments</span>
                  <span className="font-medium text-ink tabular-nums">Rs. {fmt(bankOutflow)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
