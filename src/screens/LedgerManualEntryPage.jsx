import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import { listLedgerAccounts, createLedgerTransaction } from '../data/db';

export default function LedgerManualEntryPage({
  initialAccountId = '',
  onBack,
  onSaveSuccess,
  currentUser,
  lang = 'en'
}) {
  const isUrdu = lang === 'ur';
  const isAdmin = currentUser?.role === 'admin';

  const [accounts, setAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState(initialAccountId);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [direction, setDirection] = useState('in'); // 'in' (Amount Received) | 'out' (Amount Given)
  const [amount, setAmount] = useState('');
  const [particulars, setParticulars] = useState('');
  const [referenceNo, setReferenceNo] = useState('');
  const [remarks, setRemarks] = useState('');

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchAccounts() {
      try {
        const data = await listLedgerAccounts('', true);
        setAccounts(data || []);
        if (!selectedAccountId && data && data.length > 0) {
          setSelectedAccountId(data[0].id);
        }
      } catch (err) {
        setError('Failed to load ledger accounts');
      } finally {
        setFetching(false);
      }
    }
    fetchAccounts();
  }, [initialAccountId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAdmin) {
      setError('Permission denied. Only Administrator can record ledger entries.');
      return;
    }
    if (!selectedAccountId) {
      setError('Please select a ledger account.');
      return;
    }
    if (!date) {
      setError('Date is required.');
      return;
    }
    const numAmt = Number(amount);
    if (isNaN(numAmt) || numAmt <= 0) {
      setError('Amount must be greater than zero (no zero or negative values).');
      return;
    }
    if (!particulars.trim()) {
      setError('Particulars / Description is required.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await createLedgerTransaction(selectedAccountId, {
        date,
        direction,
        amount: numAmt,
        particulars: particulars.trim(),
        referenceNo: referenceNo.trim() || null,
        remarks: remarks.trim() || null
      });
      onSaveSuccess(selectedAccountId);
    } catch (err) {
      setError(err.message || 'Failed to record manual ledger entry');
    } finally {
      setLoading(false);
    }
  };

  const selectedAccountObj = accounts.find(a => a.id === selectedAccountId);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-erp-border pb-4">
        <button
          onClick={onBack}
          className="p-2 hover:bg-concrete rounded-md transition-colors text-ink-muted hover:text-ink"
          title="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className={`text-xl font-bold text-ink ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
            Manual Ledger Entry
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            Record money received or money given for a standalone ledger account
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md font-medium">
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-surface rounded-erp border border-erp-border p-6 shadow-erp space-y-5">
        <div className="space-y-4">
          {/* Account Selector */}
          <div>
            <label htmlFor="ledgerAccountSelect" className="block text-xs font-semibold text-ink mb-1">
              Ledger Account <span className="text-red-500">*</span>
            </label>
            <select
              id="ledgerAccountSelect"
              required
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-bold"
            >
              <option value="">-- Select Ledger Account --</option>
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({acc.accountType === 'payable' ? 'Payable' : (acc.accountType === 'receivable' ? 'Receivable' : 'General')}) - Current Balance: Rs. {Number(acc.currentBalance || 0).toLocaleString()} ({acc.currentBalanceDirection || 'payable'})
                </option>
              ))}
            </select>
            {selectedAccountObj && (
              <p className="text-[11px] text-ink-muted mt-1 font-medium">
                Type: <span className="font-bold text-ink uppercase">{selectedAccountObj.accountType}</span> | Account ID: <span className="font-mono">{selectedAccountObj.id}</span>
              </p>
            )}
          </div>

          {/* Date & Direction Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ledgerEntryDate" className="block text-xs font-semibold text-ink mb-1">
                Date <span className="text-red-500">*</span>
              </label>
              <input
                id="ledgerEntryDate"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-semibold"
              />
            </div>

            <div>
              <label htmlFor="ledgerEntryDirection" className="block text-xs font-semibold text-ink mb-1">
                Entry Type / Direction <span className="text-red-500">*</span>
              </label>
              <select
                id="ledgerEntryDirection"
                value={direction}
                onChange={(e) => setDirection(e.target.value)}
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-bold"
              >
                <option value="in">Amount Received / Loan Received (Money In)</option>
                <option value="out">Amount Given / Repayment Made (Money Out)</option>
              </select>
            </div>
          </div>

          {/* Amount */}
          <div>
            <label htmlFor="ledgerEntryAmount" className="block text-xs font-semibold text-ink mb-1">
              Amount (PKR) <span className="text-red-500">*</span>
            </label>
            <input
              id="ledgerEntryAmount"
              type="number"
              min="0.01"
              step="any"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 1000000"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-mono font-bold"
            />
          </div>

          {/* Particulars */}
          <div>
            <label htmlFor="ledgerEntryParticulars" className="block text-xs font-semibold text-ink mb-1">
              Particulars / Description <span className="text-red-500">*</span>
            </label>
            <input
              id="ledgerEntryParticulars"
              type="text"
              required
              value={particulars}
              onChange={(e) => setParticulars(e.target.value)}
              placeholder="e.g. Initial loan received, Partial loan repayment, Cash lent..."
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            />
          </div>

          {/* Reference & Remarks Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ledgerEntryRef" className="block text-xs font-semibold text-ink mb-1">
                Reference No. (Optional)
              </label>
              <input
                id="ledgerEntryRef"
                type="text"
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                placeholder="e.g. CHQ-991, REC-002"
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-mono"
              />
            </div>

            <div>
              <label htmlFor="ledgerEntryRemarks" className="block text-xs font-semibold text-ink mb-1">
                Remarks (Optional)
              </label>
              <input
                id="ledgerEntryRemarks"
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Additional notes"
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-erp-border flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 bg-surface border border-erp-border text-ink hover:bg-concrete rounded-md text-xs font-semibold transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || !isAdmin}
            className="px-5 py-2 bg-registry text-white hover:bg-registry-hover disabled:opacity-50 rounded-md text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? "Recording..." : "Record Entry"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
