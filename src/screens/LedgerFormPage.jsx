import React, { useState } from 'react';
import { ArrowLeft, BookOpenCheck, Save } from 'lucide-react';
import { createLedgerAccount, updateLedgerAccount } from '../data/db';

export default function LedgerFormPage({ account = null, onBack, onSaveSuccess, lang = 'en' }) {
  const isEditing = Boolean(account && account.id);
  const isUrdu = lang === 'ur';

  const [name, setName] = useState(account?.name || '');
  const [accountType, setAccountType] = useState(account?.accountType || 'payable'); // 'payable' | 'receivable' | 'general'
  const [openingBalance, setOpeningBalance] = useState(account?.openingBalance ? String(account.openingBalance) : '0');
  const [openingBalanceDirection, setOpeningBalanceDirection] = useState(account?.openingBalanceDirection || 'payable');
  const [description, setDescription] = useState(account?.description || '');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Ledger account name is required.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const payload = {
        name: name.trim(),
        accountType,
        openingBalance: Number(openingBalance) || 0,
        openingBalanceDirection,
        description: description.trim() || null
      };

      if (isEditing) {
        await updateLedgerAccount(account.id, payload);
      } else {
        await createLedgerAccount(payload);
      }
      onSaveSuccess();
    } catch (err) {
      setError(err.message || 'Failed to save ledger account');
    } finally {
      setLoading(false);
    }
  };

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
            {isEditing ? "Edit Ledger Account" : "Add New Ledger Account"}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            Create a standalone financial ledger for loans, investments, receivables or payables
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md font-medium">
          {error}
        </div>
      )}

      {/* Dedicated Full Page Form */}
      <form onSubmit={handleSubmit} className="bg-surface rounded-erp border border-erp-border p-6 shadow-erp space-y-5">
        <div className="space-y-4">
          <div>
            <label htmlFor="ledgerAccountName" className="block text-xs font-semibold text-ink mb-1">
              Account Name / Person Name <span className="text-red-500">*</span>
            </label>
            <input
              id="ledgerAccountName"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Person A, Investor X, Private Lender"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-semibold"
            />
          </div>

          <div>
            <label htmlFor="ledgerAccountType" className="block text-xs font-semibold text-ink mb-1">
              Account Type <span className="text-red-500">*</span>
            </label>
            <select
              id="ledgerAccountType"
              value={accountType}
              onChange={(e) => {
                const newType = e.target.value;
                setAccountType(newType);
                if (newType === 'receivable') setOpeningBalanceDirection('receivable');
                else if (newType === 'payable') setOpeningBalanceDirection('payable');
              }}
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-semibold"
            >
              <option value="payable">Payable (Money Borrowed / Owed BY Business)</option>
              <option value="receivable">Receivable (Money Lent / Owed TO Business)</option>
              <option value="general">General / Both</option>
            </select>
          </div>

          {!isEditing && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-workspace p-3 rounded-md border border-erp-border">
              <div>
                <label htmlFor="ledgerOpeningBalance" className="block text-xs font-semibold text-ink mb-1">
                  Opening Balance (PKR)
                </label>
                <input
                  id="ledgerOpeningBalance"
                  type="number"
                  min="0"
                  step="any"
                  value={openingBalance}
                  onChange={(e) => setOpeningBalance(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-mono font-bold"
                />
              </div>

              <div>
                <label htmlFor="openingBalanceDirection" className="block text-xs font-semibold text-ink mb-1">
                  Balance Direction
                </label>
                <select
                  id="openingBalanceDirection"
                  value={openingBalanceDirection}
                  onChange={(e) => setOpeningBalanceDirection(e.target.value)}
                  className="w-full px-3 py-2 bg-surface border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-semibold"
                >
                  <option value="payable">Payable (Business owes this amount)</option>
                  <option value="receivable">Receivable (Person owes to business)</option>
                </select>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="ledgerAccountDescription" className="block text-xs font-semibold text-ink mb-1">
              Description / Notes (Optional)
            </label>
            <textarea
              id="ledgerAccountDescription"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Personal loan agreement, 6-month term, emergency fund..."
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry resize-none"
            />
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
            disabled={loading}
            className="px-5 py-2 bg-registry text-white hover:bg-registry-hover rounded-md text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? "Saving..." : (isEditing ? "Update Account" : "Save Account")}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
