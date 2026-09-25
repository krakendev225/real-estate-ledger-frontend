import React, { useState, useEffect } from 'react';
import { ArrowLeft, Landmark, CreditCard, ArrowUpRight, ArrowDownRight, Plus, Minus, Lock, AlertCircle, Calendar } from 'lucide-react';
import { getBankLedger, setBankOpeningBalance } from '../data/db';

export default function BankDetailPage({
  bankId,
  onBack,
  onOpenManualEntry,
  lang = 'en',
  currentUser
}) {
  const isUrdu = lang === 'ur';
  const isAdmin = currentUser?.role === 'admin';

  const [ledgerData, setLedgerData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Opening balance inline form state
  const [showOpeningForm, setShowOpeningForm] = useState(false);
  const [openingAmount, setOpeningAmount] = useState('');
  const [openingDate, setOpeningDate] = useState(new Date().toISOString().split('T')[0]);
  const [submittingOpening, setSubmittingOpening] = useState(false);

  const fetchLedger = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getBankLedger(bankId);
      setLedgerData(data);
    } catch (err) {
      setError(err.message || 'Failed to load bank ledger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (bankId) {
      fetchLedger();
    }
  }, [bankId]);

  const handleSetOpeningBalance = async (e) => {
    e.preventDefault();
    if (!openingAmount || Number(openingAmount) < 0) {
      alert('Please enter a valid opening balance amount (0 or positive).');
      return;
    }
    setSubmittingOpening(true);
    try {
      const updatedLedger = await setBankOpeningBalance(bankId, openingAmount, openingDate);
      setLedgerData(updatedLedger);
      setShowOpeningForm(false);
      setOpeningAmount('');
    } catch (err) {
      alert(err.message || 'Failed to set opening balance');
    } finally {
      setSubmittingOpening(false);
    }
  };

  if (loading && !ledgerData) {
    return (
      <div className="p-8 text-center text-ink-muted bg-surface rounded-erp border border-erp-border text-xs">
        Loading bank account ledger...
      </div>
    );
  }

  if (error || !ledgerData) {
    return (
      <div className="space-y-4">
        <button onClick={onBack} className="flex items-center gap-1 text-xs text-ink-muted hover:text-ink font-semibold">
          <ArrowLeft className="w-4 h-4" /> Back to Bank Accounts
        </button>
        <div className="p-8 text-center bg-surface rounded-erp border border-red-200 text-xs text-red-600">
          <p className="font-bold text-sm mb-1">Failed to load bank account</p>
          <p className="text-ink-muted font-mono mt-1">{error || 'Bank account not found'}</p>
        </div>
      </div>
    );
  }

  const { bank, transactions = [] } = ledgerData;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-erp-border pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-concrete rounded-md transition-colors text-ink-muted hover:text-ink"
            title="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-ink">
                {bank.bankName} — {bank.accountTitle}
              </h1>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                bank.status === 'active' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-200' : 'bg-gray-500/10 text-gray-500 border border-gray-200'
              }`}>
                {bank.status}
              </span>
            </div>
            <p className="text-xs text-ink-muted font-mono mt-0.5">
              Acc #: {bank.accountNumber} {bank.branch ? `• Branch: ${bank.branch}` : ''} {bank.iban ? `• IBAN: ${bank.iban}` : ''}
            </p>
          </div>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenManualEntry && onOpenManualEntry('incoming')}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 text-white rounded-md font-bold text-xs hover:bg-emerald-700 transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Manual Addition</span>
            </button>
            <button
              onClick={() => onOpenManualEntry && onOpenManualEntry('outgoing')}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 text-white rounded-md font-bold text-xs hover:bg-rose-700 transition-colors shadow-xs"
            >
              <Minus className="w-3.5 h-3.5" />
              <span>- Manual Deduction</span>
            </button>
          </div>
        )}
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-erp">
          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Opening Balance</p>
          <div className="flex items-center justify-between mt-1">
            <p className="text-lg font-bold text-ink">
              {bank.openingBalance !== null ? `Rs. ${Number(bank.openingBalance).toLocaleString()}` : 'Not Established'}
            </p>
            {bank.isOpeningLocked ? (
              <span className="flex items-center gap-1 text-[10px] text-amber-600 font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                <Lock className="w-3 h-3" /> Locked
              </span>
            ) : isAdmin && (
              <button
                onClick={() => setShowOpeningForm(!showOpeningForm)}
                className="text-[11px] font-bold text-registry hover:underline"
              >
                Set
              </button>
            )}
          </div>
        </div>

        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-erp">
          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Total Inflow (+)</p>
          <p className="text-lg font-bold text-emerald-600 mt-1">Rs. {Number(bank.totalIncoming || 0).toLocaleString()}</p>
        </div>

        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-erp">
          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Total Outflow (-)</p>
          <p className="text-lg font-bold text-rose-600 mt-1">Rs. {Number(bank.totalOutgoing || 0).toLocaleString()}</p>
        </div>

        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-erp bg-workspace">
          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Current Balance</p>
          <p className={`text-xl font-bold mt-1 ${(bank.currentBalance || 0) >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
            {bank.currentBalance !== null ? `Rs. ${Number(bank.currentBalance).toLocaleString()}` : '—'}
          </p>
        </div>
      </div>

      {/* Opening Balance Set Form */}
      {showOpeningForm && !bank.isOpeningLocked && (
        <form onSubmit={handleSetOpeningBalance} className="bg-amber-50/50 border border-amber-200 rounded-erp p-4 space-y-3">
          <h3 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" /> Establish Immutable Opening Balance
          </h3>
          <p className="text-[11px] text-amber-800">Once saved, the opening balance cannot be modified.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-ink mb-1">Opening Amount (Rs.)</label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={openingAmount}
                onChange={(e) => setOpeningAmount(e.target.value)}
                placeholder="e.g. 500000"
                className="w-full px-3 py-1.5 bg-white border border-erp-border rounded text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-ink mb-1">As Of Date</label>
              <input
                type="date"
                required
                value={openingDate}
                onChange={(e) => setOpeningDate(e.target.value)}
                className="w-full px-3 py-1.5 bg-white border border-erp-border rounded text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowOpeningForm(false)}
              className="px-3 py-1 bg-white border border-erp-border text-ink text-xs font-semibold rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingOpening}
              className="px-4 py-1 bg-amber-600 text-white text-xs font-bold rounded hover:bg-amber-700 disabled:opacity-50"
            >
              {submittingOpening ? 'Saving...' : 'Save Opening Balance'}
            </button>
          </div>
        </form>
      )}

      {/* Unified Bank Ledger Table */}
      <div className="bg-surface rounded-erp border border-erp-border p-5 shadow-erp space-y-4">
        <div className="flex items-center justify-between border-b border-erp-border pb-3">
          <h2 className="text-sm font-bold text-ink">Unified Bank Ledger Statements ({transactions.length})</h2>
          <span className="text-[11px] text-ink-muted">Sorted chronologically</span>
        </div>

        {transactions.length === 0 ? (
          <div className="p-6 text-center text-ink-muted italic text-xs">
            No transactions or ledger entries recorded for this bank account yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-erp-border bg-workspace text-ink-muted font-bold text-[11px] uppercase">
                  <th className="p-2.5">Date</th>
                  <th className="p-2.5">Source / Type</th>
                  <th className="p-2.5">Party / Beneficiary</th>
                  <th className="p-2.5">Particulars</th>
                  <th className="p-2.5">Reference</th>
                  <th className="p-2.5 text-right text-emerald-600">Incoming (+)</th>
                  <th className="p-2.5 text-right text-rose-600">Outgoing (-)</th>
                  <th className="p-2.5 text-right">Running Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-erp-border">
                {transactions.map((tx) => {
                  const isOpening = tx.transactionSource === 'opening';
                  const isIncoming = tx.entryType === 'incoming';

                  return (
                    <tr key={tx.transactionId} className={`hover:bg-concrete/50 transition-colors ${isOpening ? 'bg-amber-50/40 font-semibold' : ''}`}>
                      <td className="p-2.5 font-mono text-ink-muted">{tx.date}</td>
                      <td className="p-2.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isOpening ? 'bg-amber-500/10 text-amber-700 border border-amber-200' :
                          (isIncoming ? 'bg-emerald-500/10 text-emerald-700 border border-emerald-200' : 'bg-rose-500/10 text-rose-700 border border-rose-200')
                        }`}>
                          {tx.sourceLabel || (isIncoming ? 'Incoming' : 'Outgoing')}
                        </span>
                      </td>
                      <td className="p-2.5 font-bold text-ink">{tx.partyName || '—'}</td>
                      <td className="p-2.5 text-ink-muted">{tx.particulars || '—'}</td>
                      <td className="p-2.5 font-mono text-ink-light">{tx.referenceNo || '—'}</td>
                      <td className="p-2.5 text-right font-medium text-emerald-600">
                        {tx.incoming ? `Rs. ${Number(tx.incoming).toLocaleString()}` : '—'}
                      </td>
                      <td className="p-2.5 text-right font-medium text-rose-600">
                        {tx.outgoing ? `Rs. ${Number(tx.outgoing).toLocaleString()}` : '—'}
                      </td>
                      <td className="p-2.5 text-right font-bold text-ink">
                        {tx.runningBalance !== null && tx.runningBalance !== undefined ? `Rs. ${Number(tx.runningBalance).toLocaleString()}` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
