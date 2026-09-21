import React from 'react';
import {
  Building2,
  Plus,
  ArrowRight,
  BookOpen,
  CreditCard,
  FileText,
  Banknote,
  Landmark,
  FileCheck,
  TrendingUp,
  Layers,
  ArrowUpRight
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
      {/* Executive Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-erp-border pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-registry text-white">
              {isUrdu ? "مرکزی ڈیش بورڈ" : "EXECUTIVE DASHBOARD"}
            </span>
            <span className="text-xs text-ink-muted">
              {isUrdu ? "کاروباری خلاصہ" : "Real-Time Site Ledger & Business Overview"}
            </span>
          </div>
          <h1 className={`text-xl sm:text-2xl font-bold text-ink tracking-tight ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
            {isUrdu ? "مرکزی ڈیش بورڈ" : "Executive Business Overview"}
          </h1>
        </div>

        {/* Quick Actions (Admin Only) */}
        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onOpenNewSite}
              className="px-3 py-1.5 bg-surface text-ink border border-erp-border hover:bg-concrete text-xs font-semibold rounded-md shadow-xs transition-colors"
            >
              {t.addSite || "+ Add Site"}
            </button>
            <button
              onClick={() => onOpenPayment()}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-cleared text-white text-xs font-bold rounded-md shadow-xs hover:bg-emerald-700 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.recordPayment || "Record Payment"}</span>
            </button>
            <button
              onClick={() => onOpenNewExpense()}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-registry text-white text-xs font-bold rounded-md shadow-xs hover:bg-registry-hover transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.newExpense || "New Expense"}</span>
            </button>
          </div>
        )}
      </div>

      {/* 1. PRIMARY KPI STAT CARDS GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Active Sites */}
        <div className="bg-surface p-4.5 rounded-erp border border-erp-border shadow-erp flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] sm:text-[11px] font-semibold uppercase text-ink-light tracking-wider">
                Active Sites
              </span>
              <Building2 className="w-4 h-4 text-registry" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-ink tabular-nums tracking-tight mt-1">
              {activeSites.length} <span className="text-xs font-normal text-ink-muted">Sites</span>
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-erp-border text-[11px] text-ink-muted flex items-center justify-between">
            <span>Total Sites: {sites.length}</span>
            <button
              onClick={() => onNavigateTab('sites')}
              className="text-registry font-bold hover:underline inline-flex items-center gap-0.5"
            >
              View <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Card 2: Total Cost */}
        <div className="bg-surface p-4.5 rounded-erp border border-erp-border shadow-erp flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] sm:text-[11px] font-semibold uppercase text-ink-light tracking-wider">
                Total Cost
              </span>
              <TrendingUp className="w-4 h-4 text-ink-light" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-ink tabular-nums tracking-tight mt-1">
              Rs. {fmt(totalCost)}
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-erp-border text-[11px] text-ink-muted">
            Across all project ledgers
          </div>
        </div>

        {/* Card 3: Paid Amount */}
        <div className="bg-surface p-4.5 rounded-erp border border-erp-border shadow-erp flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] sm:text-[11px] font-semibold uppercase text-cleared tracking-wider">
                Paid Amount
              </span>
              <Banknote className="w-4 h-4 text-cleared" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-cleared tabular-nums tracking-tight mt-1">
              Rs. {fmt(totalPaid)}
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-erp-border text-[11px] text-cleared opacity-90 font-medium">
            Directly cleared expenditures
          </div>
        </div>

        {/* Card 4: Pending Payment */}
        <div className="bg-surface p-4.5 rounded-erp border border-erp-border shadow-erp flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] sm:text-[11px] font-semibold uppercase text-baqaya tracking-wider">
                Pending Payment
              </span>
              <Layers className="w-4 h-4 text-baqaya" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-baqaya tabular-nums tracking-tight mt-1">
              Rs. {fmt(pendingPayment)}
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-erp-border text-[11px] text-baqaya opacity-90 font-medium">
            Outstanding site liabilities
          </div>
        </div>
      </div>

      {/* 2. SITE OVERVIEW SUMMARY PANEL */}
      <div className="bg-surface rounded-erp border border-erp-border overflow-hidden shadow-erp">
        <div className="px-4 py-3 bg-erp-cardHeader border-b border-erp-border flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-ink">Construction Sites Overview</h2>
            <p className="text-[11px] text-ink-muted">Active projects and cost progress summary</p>
          </div>
          <button
            onClick={() => onNavigateTab('sites')}
            className="text-xs font-bold text-registry hover:underline inline-flex items-center gap-1"
          >
            <span>View all Sites</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-erp-cardHeader text-ink border-b border-erp-border font-semibold text-[11px] uppercase tracking-wider">
                <th className="py-2.5 px-4">Site Name</th>
                <th className="py-2.5 px-4 text-right">Total Cost</th>
                <th className="py-2.5 px-4 text-right">Paid</th>
                <th className="py-2.5 px-4 text-right">Pending</th>
                <th className="py-2.5 px-4 text-center w-28">Status</th>
                <th className="py-2.5 px-4 text-right w-24">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-erp-border">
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
                      className="hover:bg-workspace cursor-pointer transition-colors group"
                    >
                      <td className="py-3 px-4 font-bold text-ink group-hover:text-registry transition-colors">
                        <div>{site.name}</div>
                        {site.location && (
                          <div className="text-[10px] text-ink-light font-normal">{site.location}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-ink tabular-nums">
                        Rs. {fmt(sCost)}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-cleared tabular-nums">
                        Rs. {fmt(sPaid)}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-baqaya tabular-nums">
                        Rs. {fmt(sPending)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-workspace border border-erp-border text-ink">
                          {site.status || 'Active'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectSite(site.id);
                          }}
                          className="px-2.5 py-1 bg-surface border border-erp-border group-hover:border-registry group-hover:bg-registry group-hover:text-white rounded-md text-[11px] font-semibold transition-colors inline-flex items-center gap-1"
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

      {/* 3. TWO-COLUMN GRID: RECENT EXPENSES & RECENT PAYMENTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Site Expenses */}
        <div className="bg-surface rounded-erp border border-erp-border overflow-hidden shadow-erp flex flex-col justify-between">
          <div>
            <div className="px-4 py-3 bg-erp-cardHeader border-b border-erp-border flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-ink">Recent Site Expenses</h2>
                <p className="text-[11px] text-ink-muted">Latest deliveries and site costs</p>
              </div>
              <button
                onClick={() => onNavigateTab('sites')}
                className="text-xs font-bold text-registry hover:underline inline-flex items-center gap-1"
              >
                <span>View Site Ledger</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[450px]">
                <thead>
                  <tr className="bg-erp-cardHeader text-ink border-b border-erp-border font-semibold text-[11px] uppercase tracking-wider">
                    <th className="py-2.5 px-3 w-24">Date</th>
                    <th className="py-2.5 px-3">Site / Category</th>
                    <th className="py-2.5 px-3">Vendor / Party</th>
                    <th className="py-2.5 px-3 text-right">Amount</th>
                    <th className="py-2.5 px-3 text-center w-24">Mode</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-erp-border">
                  {recentExpensesList.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-6 text-center text-ink-muted italic">
                        No recent expenses.
                      </td>
                    </tr>
                  ) : (
                    recentExpensesList.map(exp => (
                      <tr key={exp.id} className="hover:bg-workspace transition-colors">
                        <td className="py-2.5 px-3 font-semibold text-ink whitespace-nowrap tabular-nums">
                          {exp.date}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <div className="font-bold text-ink">{exp.siteName}</div>
                          <div className="text-[10px] text-ink-light">{exp.category}</div>
                        </td>
                        <td className="py-2.5 px-3 font-medium text-ink max-w-[130px] truncate">
                          {exp.party || exp.accountName || "Vendor"}
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-ink tabular-nums">
                          Rs. {fmt(exp.amount)}
                        </td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            exp.paymentMode === 'cash'
                              ? 'bg-emerald-50 text-cleared border border-emerald-200'
                              : 'bg-blue-50 text-blue-800 border border-blue-200'
                          }`}>
                            Mode: {exp.paymentMode === 'cash' ? 'Cash' : 'Credit'}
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

        {/* Recent Payments */}
        <div className="bg-surface rounded-erp border border-erp-border overflow-hidden shadow-erp flex flex-col justify-between">
          <div>
            <div className="px-4 py-3 bg-erp-cardHeader border-b border-erp-border flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-ink">Recent Payments</h2>
                <p className="text-[11px] text-ink-muted">Latest cash & bank disbursements</p>
              </div>
              <button
                onClick={() => onNavigateTab('payments')}
                className="text-xs font-bold text-registry hover:underline inline-flex items-center gap-1"
              >
                <span>View all Payments</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[450px]">
                <thead>
                  <tr className="bg-erp-cardHeader text-ink border-b border-erp-border font-semibold text-[11px] uppercase tracking-wider">
                    <th className="py-2.5 px-3 w-24">Date</th>
                    <th className="py-2.5 px-3">Party / Vendor</th>
                    <th className="py-2.5 px-3">Context</th>
                    <th className="py-2.5 px-3 text-right">Amount</th>
                    <th className="py-2.5 px-3 text-center w-24">Method</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-erp-border">
                  {recentPaymentsList.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-6 text-center text-ink-muted italic">
                        No payments recorded yet.
                      </td>
                    </tr>
                  ) : (
                    recentPaymentsList.map(pay => (
                      <tr
                        key={pay.id}
                        onClick={() => pay.accountId && onSelectAccount(pay.accountId)}
                        className={`hover:bg-workspace transition-colors ${pay.accountId ? 'cursor-pointer' : ''}`}
                      >
                        <td className="py-2.5 px-3 font-semibold text-ink whitespace-nowrap tabular-nums">
                          {pay.date}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-ink whitespace-nowrap">
                          {pay.partyName}
                        </td>
                        <td className="py-2.5 px-3 text-ink-muted text-[11px] whitespace-nowrap">
                          {pay.siteName || "Party Khata"}
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-cleared tabular-nums">
                          Rs. {fmt(pay.amount)}
                        </td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase">
                            {pay.paymentMethod === 'cash' ? (
                              <span className="text-cleared flex items-center gap-0.5">
                                <Banknote className="w-3 h-3" /> Cash
                              </span>
                            ) : pay.paymentMethod === 'bank' ? (
                              <span className="text-blue-700 flex items-center gap-0.5">
                                <Landmark className="w-3 h-3" /> Bank
                              </span>
                            ) : (
                              <span className="text-purple-700 flex items-center gap-0.5">
                                <FileCheck className="w-3 h-3" /> Cheque
                              </span>
                            )}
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
      </div>

      {/* 4. TWO-COLUMN GRID: KHATA SNAPSHOT & FINANCIAL SNAPSHOT */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Khata Snapshot */}
        <div className="bg-surface rounded-erp border border-erp-border overflow-hidden shadow-erp flex flex-col justify-between">
          <div>
            <div className="px-4 py-3 bg-erp-cardHeader border-b border-erp-border flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-ink">Supplier Khatas Snapshot</h2>
                <p className="text-[11px] text-ink-muted">Party accounts with outstanding balances</p>
              </div>
              <button
                onClick={() => onNavigateTab('khatas')}
                className="text-xs font-bold text-registry hover:underline inline-flex items-center gap-1"
              >
                <span>View Khatas</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-4 bg-workspace border-b border-erp-border grid grid-cols-2 gap-3">
              <div>
                <span className="text-[10px] font-semibold text-ink-light uppercase block">Total Accounts</span>
                <span className="text-base font-bold text-ink tabular-nums">{accounts.length} Khatas</span>
              </div>
              <div>
                <span className="text-[10px] font-semibold text-baqaya uppercase block">Total Outstanding Baqaya</span>
                <span className="text-base font-bold text-baqaya tabular-nums">Rs. {fmt(totalKhataOutstanding)}</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[400px]">
                <thead>
                  <tr className="bg-erp-cardHeader text-ink border-b border-erp-border font-semibold text-[11px] uppercase tracking-wider">
                    <th className="py-2.5 px-3">Party Name</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3 text-right">Outstanding Baqaya</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-erp-border">
                  {topKhataParties.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="py-6 text-center text-ink-muted italic">
                        No Khatas with outstanding balances.
                      </td>
                    </tr>
                  ) : (
                    topKhataParties.map(acc => (
                      <tr
                        key={acc.id}
                        onClick={() => onSelectAccount(acc.id)}
                        className="hover:bg-workspace cursor-pointer transition-colors group"
                      >
                        <td className="py-2.5 px-3 font-bold text-ink group-hover:text-registry transition-colors">
                          {acc.name}
                        </td>
                        <td className="py-2.5 px-3 text-ink-muted">
                          <span className="px-2 py-0.5 rounded text-[10px] bg-workspace border border-erp-border">
                            {acc.category}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-baqaya tabular-nums">
                          Rs. {fmt(acc.currentBaqaya)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Financial Outflow Snapshot */}
        <div className="bg-surface rounded-erp border border-erp-border p-5 shadow-erp flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-erp-border mb-4">
              <div>
                <h2 className="text-sm font-bold text-ink">Financial & Cashflow Snapshot</h2>
                <p className="text-[11px] text-ink-muted">Authoritative report summary metrics</p>
              </div>
              <button
                onClick={() => onNavigateTab('reports')}
                className="text-xs font-bold text-registry hover:underline inline-flex items-center gap-1"
              >
                <span>View Reports</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Cash Outflow */}
              <div className="p-3.5 rounded-md bg-workspace border border-erp-border flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold text-ink-light uppercase block">Cash Outflow</span>
                  <span className="text-xs text-ink-muted">Direct site cash expenditures</span>
                </div>
                <div className="text-base font-bold text-ink tabular-nums">
                  Rs. {fmt(cashOutflow)}
                </div>
              </div>

              {/* Bank Payments Outflow */}
              <div className="p-3.5 rounded-md bg-workspace border border-erp-border flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold text-blue-700 uppercase block">Bank / Payment Outflow</span>
                  <span className="text-xs text-ink-muted">Cleared payments & settlements</span>
                </div>
                <div className="text-base font-bold text-blue-700 tabular-nums">
                  Rs. {fmt(bankOutflow)}
                </div>
              </div>

              {/* Total Disbursement */}
              <div className="p-3.5 rounded-md bg-emerald-50/70 border border-emerald-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold text-cleared uppercase block">Total Disbursed Outflow</span>
                  <span className="text-xs text-cleared opacity-80">Combined financial outflow</span>
                </div>
                <div className="text-lg font-bold text-cleared tabular-nums">
                  Rs. {fmt(totalOutflow)}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-erp-border flex items-center justify-between text-[11px] text-ink-muted">
            <span>Authoritative backend report metrics</span>
            <button
              onClick={() => onNavigateTab('reports')}
              className="text-registry font-bold hover:underline inline-flex items-center gap-1"
            >
              Open Reports & Rokar <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
