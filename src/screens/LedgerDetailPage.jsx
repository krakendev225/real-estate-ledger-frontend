import React, { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Search, RefreshCw, Power, Edit, Download } from 'lucide-react';
import { getLedgerAccount, updateLedgerAccount } from '../data/db';
import { exportLedgerAccountToExcel } from '../utils/excelExport';

export default function LedgerDetailPage({
  accountId,
  onBack,
  onOpenManualEntry,
  onEditAccount,
  currentUser,
  lang = 'en'
}) {
  const isUrdu = lang === 'ur';
  const isAdmin = currentUser?.role === 'admin';

  const [accountData, setAccountData] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);

  const fetchAccount = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getLedgerAccount(accountId);
      setAccountData(data);
    } catch (err) {
      setError(err.message || 'Failed to load ledger account details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accountId) fetchAccount();
  }, [accountId]);

  const handleToggleActive = async () => {
    if (!isAdmin || !accountData) return;
    const newStatus = !accountData.isActive;
    const confirmMsg = newStatus
      ? `Reactivate ledger account '${accountData.name}'?`
      : `Deactivate ledger account '${accountData.name}'? Historical transactions will remain preserved.`;

    if (!window.confirm(confirmMsg)) return;

    setUpdating(true);
    try {
      await updateLedgerAccount(accountData.id, { isActive: newStatus });
      await fetchAccount();
    } catch (err) {
      alert(err.message || 'Failed to update account status');
    } finally {
      setUpdating(false);
    }
  };

  const handleExportExcel = () => {
    if (accountData) {
      exportLedgerAccountToExcel(accountData, accountData.transactions || []);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-ink-muted text-xs gap-2">
        <RefreshCw className="w-6 h-6 animate-spin text-registry" />
        <span>Loading ledger account statement...</span>
      </div>
    );
  }

  if (error || !accountData) {
    return (
      <div className="space-y-4 max-w-3xl mx-auto">
        <button onClick={onBack} className="flex items-center gap-1 text-xs text-ink-muted hover:text-ink">
          <ArrowLeft className="w-4 h-4" /> Back to Ledgers
        </button>
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
          {error || 'Ledger account not found.'}
        </div>
      </div>
    );
  }

  // Raw transactions
  const rawTxs = accountData.transactions || [];

  // Sort ascending by date to compute running balance from opening in chronological order
  const sortedAsc = [...rawTxs].sort((a, b) => new Date(a.date) - new Date(b.date));

  const opBal = Number(accountData.openingBalance || 0);
  const opDir = accountData.openingBalanceDirection || 'payable';
  let running = opDir === 'payable' ? opBal : -opBal;

  const txsWithBalanceMap = new Map();
  sortedAsc.forEach(t => {
    const amt = Number(t.amount || 0);
    if (t.direction === 'in') {
      running += amt;
    } else {
      running -= amt;
    }
    txsWithBalanceMap.set(t.id, running);
  });

  // Filter transactions for display search
  let filteredTxs = sortedAsc;
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filteredTxs = filteredTxs.filter(t =>
      (t.particulars && t.particulars.toLowerCase().includes(q)) ||
      (t.referenceNo && t.referenceNo.toLowerCase().includes(q)) ||
      (t.remarks && t.remarks.toLowerCase().includes(q))
    );
  }

  const currBal = Number(accountData.currentBalance || 0);
  const currDir = accountData.currentBalanceDirection || 'payable';

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-erp-border pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-concrete rounded-md transition-colors text-ink-muted hover:text-ink"
            title="Back to Ledgers"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className={`text-xl font-bold text-ink ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
                {accountData.name}
              </h1>
              <span className={`px-2 py-0.5 text-[10px] font-extrabold uppercase rounded-xs border ${
                accountData.accountType === 'payable' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                accountData.accountType === 'receivable' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                'bg-slate-100 text-slate-800 border-slate-300'
              }`}>
                {accountData.accountType}
              </span>
              <span className={`px-2 py-0.5 text-[10px] font-bold rounded-xs ${
                accountData.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
              }`}>
                {accountData.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            <p className="text-xs text-ink-muted mt-0.5">
              {accountData.description || "Standalone financial ledger account"}
            </p>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="px-3.5 py-1.5 bg-surface border border-erp-border text-ink hover:bg-concrete rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-ink-muted" />
            <span>Export Excel</span>
          </button>

          {isAdmin && (
            <>
              <button
                onClick={() => onEditAccount(accountData)}
                className="px-3 py-1.5 bg-surface border border-erp-border text-ink hover:bg-concrete rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                onClick={handleToggleActive}
                disabled={updating}
                className={`px-3 py-1.5 border rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  accountData.isActive
                    ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                <span>{accountData.isActive ? 'Deactivate' : 'Reactivate'}</span>
              </button>
            </>
          )}

          {isAdmin && accountData.isActive && (
            <button
              onClick={() => onOpenManualEntry(accountData.id)}
              className="px-3.5 py-1.5 bg-registry text-white hover:bg-registry-hover rounded-md text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Record Entry</span>
            </button>
          )}
        </div>
      </div>

      {/* Account KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">OPENING BALANCE</span>
          <div className="text-lg font-bold text-ink tabular-nums mt-1 font-mono">
            Rs. {opBal.toLocaleString()} <span className="text-xs text-ink-muted font-sans font-medium uppercase">({opDir})</span>
          </div>
        </div>

        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">TOTAL PAYMENT IN / PAYMENT OUT</span>
          <div className="text-sm font-semibold text-ink tabular-nums mt-1 space-x-2 font-mono">
            <span className="text-emerald-700 font-bold">+ Rs. {(accountData.totalIn || 0).toLocaleString()}</span>
            <span className="text-slate-400">|</span>
            <span className="text-amber-800 font-bold">- Rs. {(accountData.totalOut || 0).toLocaleString()}</span>
          </div>
        </div>

        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">CURRENT OUTSTANDING BALANCE</span>
          <div className={`text-xl font-extrabold tabular-nums mt-1 font-mono ${currDir === 'receivable' ? 'text-emerald-700' : 'text-amber-800'}`}>
            Rs. {currBal.toLocaleString()} <span className="text-xs font-sans font-bold uppercase">({currDir})</span>
          </div>
        </div>
      </div>

      {/* Account Transactions Section */}
      <div className="bg-surface rounded-erp border border-erp-border shadow-erp p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-erp-border pb-3">
          <h2 className="text-sm font-bold text-ink uppercase tracking-wider">
            Ledger Transactions ({filteredTxs.length})
          </h2>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-ink-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search particulars or ref..."
              className="w-full pl-8 pr-3 py-1.5 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-medium"
            />
          </div>
        </div>

        {/* Transactions Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-workspace text-ink-muted font-semibold border-b border-erp-border">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Particulars / Description</th>
                <th className="py-2.5 px-3">Ref No.</th>
                <th className="py-2.5 px-3 text-right">Payment In</th>
                <th className="py-2.5 px-3 text-right">Payment Out</th>
                <th className="py-2.5 px-3 text-right">Running Balance</th>
                <th className="py-2.5 px-3 text-right text-emerald-700">Receivable</th>
                <th className="py-2.5 px-3 text-right text-amber-800">Payable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-erp-border/60">
              {/* Opening Balance Row */}
              <tr className="bg-slate-50/70 font-semibold border-b border-erp-border">
                <td className="py-2.5 px-3 whitespace-nowrap text-ink-muted italic">Account Opening</td>
                <td className="py-2.5 px-3 text-ink">Opening Balance</td>
                <td className="py-2.5 px-3 font-mono text-ink-muted">—</td>
                <td className="py-2.5 px-3 text-right font-mono text-ink-muted">—</td>
                <td className="py-2.5 px-3 text-right font-mono text-ink-muted">—</td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-ink">
                  Rs. {opBal.toLocaleString()}
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-700">
                  {opDir === 'receivable' && opBal > 0 ? `Rs. ${opBal.toLocaleString()}` : '—'}
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-semibold text-amber-800">
                  {opDir === 'payable' && opBal > 0 ? `Rs. ${opBal.toLocaleString()}` : '—'}
                </td>
              </tr>

              {filteredTxs.length > 0 ? (
                filteredTxs.map((tx) => {
                  const runningNet = txsWithBalanceMap.get(tx.id) || 0;
                  const absRunning = Math.abs(runningNet);
                  const isPayable = runningNet >= 0;

                  return (
                    <tr key={tx.id} className="hover:bg-concrete/40 transition-colors">
                      <td className="py-2.5 px-3 font-medium whitespace-nowrap text-ink-muted">{tx.date}</td>
                      <td className="py-2.5 px-3 font-semibold text-ink">
                        {tx.particulars}
                        {tx.remarks && <span className="block text-[10px] text-ink-muted font-normal mt-0.5">{tx.remarks}</span>}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-ink-muted">{tx.referenceNo || '—'}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-700">
                        {tx.direction === 'in' ? `Rs. ${Number(tx.amount).toLocaleString()}` : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-amber-800">
                        {tx.direction === 'out' ? `Rs. ${Number(tx.amount).toLocaleString()}` : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-ink">
                        Rs. {absRunning.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-700">
                        {!isPayable && absRunning > 0 ? `Rs. ${absRunning.toLocaleString()}` : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-amber-800">
                        {isPayable && absRunning > 0 ? `Rs. ${absRunning.toLocaleString()}` : '—'}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-ink-muted text-xs italic">
                    No transactions recorded for this ledger account yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
