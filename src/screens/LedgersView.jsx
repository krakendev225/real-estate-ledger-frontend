import React, { useState, useEffect } from 'react';
import { Search, Plus, BookOpenCheck, RefreshCw, Filter, FileText, ArrowRight, User } from 'lucide-react';
import { translations } from '../i18n/translations';
import { listLedgerAccounts, listLedgerTransactions } from '../data/db';

export default function LedgersView({
  onOpenAccountDetail,
  onOpenNewAccountForm,
  onOpenManualEntry,
  currentUser,
  lang = 'en'
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';
  const isAdmin = currentUser?.role === 'admin';

  // Sub-tab view: 'accounts' | 'transactions' | 'manual-entry'
  const [activeTab, setActiveTab] = useState('accounts');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [activeOnly, setActiveOnly] = useState(false);
  const [selectedAccountIdFilter, setSelectedAccountIdFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Data States
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch Accounts or Transactions depending on active tab or search query
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (activeTab === 'accounts') {
        const accs = await listLedgerAccounts(searchQuery, activeOnly);
        setAccounts(accs || []);
      } else if (activeTab === 'transactions') {
        const txs = await listLedgerTransactions({
          accountId: selectedAccountIdFilter,
          q: searchQuery,
          from: dateFrom,
          to: dateTo
        });
        setTransactions(txs || []);
      }
    } catch (err) {
      console.error('Failed to load ledger data:', err);
      setError(err.message || 'Failed to load ledger data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab, searchQuery, activeOnly, selectedAccountIdFilter, dateFrom, dateTo]);

  // Compute total payable & receivable across all accounts
  const totalPayable = accounts
    .filter(a => a.currentBalanceDirection === 'payable')
    .reduce((sum, a) => sum + Number(a.currentBalance || 0), 0);

  const totalReceivable = accounts
    .filter(a => a.currentBalanceDirection === 'receivable')
    .reduce((sum, a) => sum + Number(a.currentBalance || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-erp-border pb-4">
        <div>
          <h1 className={`text-xl sm:text-2xl font-bold text-ink tracking-tight ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
            {isUrdu ? "لیجرز کھاتے" : "Ledgers"}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            Standalone ledger accounts for loans, investments, receivables and payables
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {isAdmin && (
            <>
              <button
                onClick={onOpenManualEntry}
                className="px-3.5 py-1.5 bg-surface border border-erp-border text-ink hover:bg-concrete rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Manual Entry</span>
              </button>
              <button
                onClick={onOpenNewAccountForm}
                className="px-4 py-1.5 bg-registry text-white hover:bg-registry-hover rounded-md text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Ledger Account</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* KPI Cards Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">TOTAL LEDGER ACCOUNTS</span>
          <div className="text-2xl font-bold text-ink tabular-nums mt-1 font-mono">
            {accounts.length} <span className="text-xs text-ink-muted font-sans font-normal">Accounts</span>
          </div>
        </div>

        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">TOTAL OUTSTANDING PAYABLE</span>
          <div className="text-xl font-extrabold text-amber-800 tabular-nums mt-1 font-mono">
            Rs. {totalPayable.toLocaleString()}
          </div>
        </div>

        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">TOTAL OUTSTANDING RECEIVABLE</span>
          <div className="text-xl font-extrabold text-emerald-700 tabular-nums mt-1 font-mono">
            Rs. {totalReceivable.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Sub-view Navigation Tabs */}
      <div className="flex items-center justify-between gap-4 border-b border-erp-border pb-1">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('accounts')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-md transition-colors ${
              activeTab === 'accounts'
                ? 'bg-registry text-white shadow-xs'
                : 'bg-surface border border-erp-border text-ink-muted hover:text-ink hover:bg-concrete'
            }`}
          >
            All Accounts
          </button>
          <button
            onClick={() => setActiveTab('transactions')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-md transition-colors ${
              activeTab === 'transactions'
                ? 'bg-registry text-white shadow-xs'
                : 'bg-surface border border-erp-border text-ink-muted hover:text-ink hover:bg-concrete'
            }`}
          >
            Transactions
          </button>
        </div>

        <button
          onClick={fetchData}
          disabled={loading}
          className="p-1.5 rounded-md hover:bg-concrete text-ink-muted hover:text-ink transition-colors"
          title="Refresh Data"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Controls & Filter Bar */}
      <div className="bg-surface rounded-erp border border-erp-border p-4 shadow-erp space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Search by name */}
          <div className="relative w-full sm:w-80">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-ink-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={activeTab === 'accounts' ? "Search by account name..." : "Search transactions..."}
              className="w-full pl-8 pr-3 py-1.5 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-medium"
            />
          </div>

          {/* Active Tab specific filters */}
          {activeTab === 'accounts' && (
            <label className="flex items-center gap-2 text-xs text-ink-muted font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={activeOnly}
                onChange={(e) => setActiveOnly(e.target.checked)}
                className="rounded text-registry focus:ring-registry"
              />
              <span>Show Active Only</span>
            </label>
          )}

          {activeTab === 'transactions' && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="px-2 py-1 bg-workspace border border-erp-border rounded-md text-xs text-ink font-semibold"
              />
              <span className="text-ink-muted">to</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="px-2 py-1 bg-workspace border border-erp-border rounded-md text-xs text-ink font-semibold"
              />
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
          {error}
        </div>
      )}

      {/* VIEW 1: ALL ACCOUNTS LIST */}
      {activeTab === 'accounts' && (
        <div className="bg-surface rounded-erp border border-erp-border shadow-erp overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-workspace text-ink-muted font-semibold border-b border-erp-border">
                  <th className="py-3 px-4">Account Name</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4 text-right">Outstanding Balance</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-erp-border/60">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-ink-muted text-xs">
                      <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-registry" />
                      Loading accounts...
                    </td>
                  </tr>
                ) : accounts.length > 0 ? (
                  accounts.map((acc) => {
                    const bal = Number(acc.currentBalance || 0);
                    const dir = acc.currentBalanceDirection || 'payable';

                    return (
                      <tr
                        key={acc.id}
                        onClick={() => onOpenAccountDetail(acc.id)}
                        className="hover:bg-concrete/40 transition-colors cursor-pointer"
                      >
                        <td className="py-3 px-4 font-bold text-ink">
                          {acc.name}
                          {acc.description && (
                            <span className="block text-[10px] text-ink-muted font-normal mt-0.5">{acc.description}</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-xs border ${
                            acc.accountType === 'payable' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                            acc.accountType === 'receivable' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                            'bg-slate-100 text-slate-800 border-slate-300'
                          }`}>
                            {acc.accountType}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-extrabold text-ink text-sm">
                          Rs. {bal.toLocaleString()}{' '}
                          <span className={`text-[10px] font-sans font-bold uppercase ${dir === 'receivable' ? 'text-emerald-700' : 'text-amber-800'}`}>
                            ({dir})
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-xs ${
                            acc.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {acc.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenAccountDetail(acc.id);
                            }}
                            className="px-2.5 py-1 bg-workspace hover:bg-concrete border border-erp-border text-ink rounded text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                          >
                            <span>Open</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-ink-muted text-xs italic">
                      No ledger accounts found matching your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 2: TRANSACTIONS LIST */}
      {activeTab === 'transactions' && (
        <div className="bg-surface rounded-erp border border-erp-border shadow-erp overflow-hidden">
          <div className="p-3 border-b border-erp-border bg-workspace text-xs font-semibold text-ink-muted">
            Read-only register of transactions across all ledger accounts
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-workspace text-ink-muted font-semibold border-b border-erp-border">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Ledger Account</th>
                  <th className="py-2.5 px-3">Particulars / Description</th>
                  <th className="py-2.5 px-3">Ref No.</th>
                  <th className="py-2.5 px-3 text-center">Type</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-erp-border/60">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-ink-muted text-xs">
                      <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-registry" />
                      Loading transactions...
                    </td>
                  </tr>
                ) : transactions.length > 0 ? (
                  transactions.map((tx) => (
                    <tr
                      key={tx.id}
                      onClick={() => onOpenAccountDetail(tx.ledgerAccountId)}
                      className="hover:bg-concrete/40 transition-colors cursor-pointer"
                    >
                      <td className="py-2.5 px-3 font-medium text-ink-muted whitespace-nowrap">{tx.date}</td>
                      <td className="py-2.5 px-3 font-bold text-ink">{tx.accountName}</td>
                      <td className="py-2.5 px-3 font-semibold text-ink">
                        {tx.particulars}
                        {tx.remarks && <span className="block text-[10px] text-ink-muted font-normal mt-0.5">{tx.remarks}</span>}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-ink-muted">{tx.referenceNo || '—'}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-xs ${
                          tx.direction === 'in' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {tx.direction === 'in' ? 'Money In' : 'Money Out'}
                        </span>
                      </td>
                      <td className={`py-2.5 px-3 text-right font-mono font-bold ${
                        tx.direction === 'in' ? 'text-emerald-700' : 'text-amber-800'
                      }`}>
                        Rs. {Number(tx.amount).toLocaleString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-ink-muted text-xs italic">
                      No ledger transactions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
