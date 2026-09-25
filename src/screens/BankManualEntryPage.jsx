import React, { useState } from 'react';
import { ArrowLeft, Save, Plus, Minus, Landmark, Calendar, User, FileText } from 'lucide-react';
import { addBankManualEntry } from '../data/db';

export default function BankManualEntryPage({
  bankId,
  initialType = 'incoming',
  onBack,
  onSaveSuccess,
  lang = 'en'
}) {
  const isUrdu = lang === 'ur';

  const [formData, setFormData] = useState({
    entryType: initialType,
    partyName: '',
    particulars: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    referenceNo: '',
    remarks: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.partyName.trim()) {
      setError('Party / Beneficiary name is required');
      return;
    }
    if (!formData.particulars.trim()) {
      setError('Particulars / Purpose is required');
      return;
    }
    const numAmt = parseFloat(formData.amount);
    if (isNaN(numAmt) || numAmt <= 0) {
      setError('Amount must be greater than zero');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await addBankManualEntry(bankId, {
        entryType: formData.entryType,
        partyName: formData.partyName.trim(),
        particulars: formData.particulars.trim(),
        amount: numAmt,
        date: formData.date,
        referenceNo: formData.referenceNo.trim(),
        remarks: formData.remarks.trim()
      });
      onSaveSuccess();
    } catch (err) {
      setError(err.message || 'Failed to record manual bank entry');
    } finally {
      setLoading(false);
    }
  };

  const isIncoming = formData.entryType === 'incoming';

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
          <h1 className="text-xl font-bold text-ink">
            {isIncoming ? 'Record Manual Bank Addition (+)' : 'Record Manual Bank Deduction (-)'}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            Record manual transaction into bank ledger statement
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-surface rounded-erp border border-erp-border p-6 shadow-erp space-y-4">
        {/* Entry Type Selector */}
        <div>
          <label className="block text-xs font-semibold text-ink mb-1.5">
            Transaction Type
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, entryType: 'incoming' })}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-bold border transition-colors ${
                formData.entryType === 'incoming'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-workspace text-ink-muted border-erp-border hover:text-ink'
              }`}
            >
              <Plus className="w-4 h-4" /> Manual Addition (+)
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, entryType: 'outgoing' })}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-bold border transition-colors ${
                formData.entryType === 'outgoing'
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-workspace text-ink-muted border-erp-border hover:text-ink'
              }`}
            >
              <Minus className="w-4 h-4" /> Manual Deduction (-)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Party Name */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Party / Beneficiary Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="text"
                required
                value={formData.partyName}
                onChange={(e) => setFormData({ ...formData, partyName: e.target.value })}
                placeholder="e.g. Client Deposit / Tax Deduction"
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Amount (Rs.) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              required
              min="0"
              step="any"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              placeholder="e.g. 50000"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-bold"
            />
          </div>

          {/* Particulars */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-ink mb-1">
              Particulars / Purpose Description <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.particulars}
              onChange={(e) => setFormData({ ...formData, particulars: e.target.value })}
              placeholder="e.g. Direct bank deposit for project milestone"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            />
          </div>

          {/* Date */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Transaction Date
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-mono"
              />
            </div>
          </div>

          {/* Reference No */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Reference / Cheque #
            </label>
            <input
              type="text"
              value={formData.referenceNo}
              onChange={(e) => setFormData({ ...formData, referenceNo: e.target.value })}
              placeholder="e.g. CHQ-98765"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-erp-border">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 bg-workspace border border-erp-border text-ink rounded-md font-semibold text-xs hover:bg-concrete transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className={`flex items-center gap-1.5 px-5 py-2 text-white rounded-md font-bold text-xs transition-colors shadow-xs disabled:opacity-50 ${
              isIncoming ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Recording...' : (isIncoming ? 'Record Addition' : 'Record Deduction')}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
