import React, { useState } from 'react';
import { ArrowLeft, Save, Landmark } from 'lucide-react';
import { createBank, updateBank } from '../data/db';

export default function BankFormPage({
  bank = null,
  onBack,
  onSaveSuccess,
  lang = 'en'
}) {
  const isUrdu = lang === 'ur';
  const isEdit = Boolean(bank && bank.id);

  const [formData, setFormData] = useState({
    bankName: bank?.bankName || '',
    accountTitle: bank?.accountTitle || '',
    accountNumber: bank?.accountNumber || '',
    iban: bank?.iban || '',
    branchCode: bank?.branchCode || '',
    status: bank?.status || 'active'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.bankName.trim()) {
      setError('Bank Name is required');
      return;
    }
    if (!formData.accountTitle.trim()) {
      setError('Account Title is required');
      return;
    }
    if (!formData.accountNumber.trim()) {
      setError('Account Number is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (isEdit) {
        await updateBank(bank.id, formData);
      } else {
        await createBank(formData);
      }
      onSaveSuccess();
    } catch (err) {
      setError(err.message || 'Failed to save bank account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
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
            {isEdit ? (isUrdu ? "بینک اکاؤنٹ ترمیم کریں" : "Edit Bank Account") : (isUrdu ? "نیا بینک اکاؤنٹ شامل کریں" : "Add New Bank Account")}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            {isUrdu ? "کمپنی کے رسمی بینک اکاؤنٹ کی تفصیلات درج کریں" : "Configure official company bank accounts for digital outflows & cheque payments"}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-surface rounded-erp border border-erp-border p-6 shadow-erp space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Bank Name */}
          <div>
            <label htmlFor="bankName" className="block text-xs font-semibold text-ink mb-1">
              Bank Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Landmark className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="text"
                id="bankName"
                name="bankName"
                required
                value={formData.bankName}
                onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                placeholder="e.g. Meezan Bank / HBL / MCB"
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* Account Title */}
          <div>
            <label htmlFor="accountTitle" className="block text-xs font-semibold text-ink mb-1">
              Account Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="accountTitle"
              name="accountTitle"
              required
              value={formData.accountTitle}
              onChange={(e) => setFormData({ ...formData, accountTitle: e.target.value })}
              placeholder="e.g. Real Estate Ledger Pvt Ltd"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            />
          </div>

          {/* Account Number */}
          <div>
            <label htmlFor="accountNumber" className="block text-xs font-semibold text-ink mb-1">
              Account Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="accountNumber"
              name="accountNumber"
              required
              value={formData.accountNumber}
              onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
              placeholder="e.g. 01020304050607"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-mono"
            />
          </div>

          {/* Branch Code */}
          <div>
            <label htmlFor="branchCode" className="block text-xs font-semibold text-ink mb-1">
              Branch Code
            </label>
            <input
              type="text"
              id="branchCode"
              name="branchCode"
              value={formData.branchCode}
              onChange={(e) => setFormData({ ...formData, branchCode: e.target.value })}
              placeholder="e.g. 0184"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-mono"
            />
          </div>

          {/* IBAN */}
          <div className="md:col-span-2">
            <label htmlFor="iban" className="block text-xs font-semibold text-ink mb-1">
              IBAN Number
            </label>
            <input
              type="text"
              id="iban"
              name="iban"
              value={formData.iban}
              onChange={(e) => setFormData({ ...formData, iban: e.target.value })}
              placeholder="e.g. PK36MEZN0001020304050607"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry uppercase font-mono"
            />
          </div>

          {/* Status */}
          {isEdit && (
            <div>
              <label htmlFor="status" className="block text-xs font-semibold text-ink mb-1">
                Status
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          )}
        </div>

        {/* Buttons */}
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
            className="flex items-center gap-1.5 px-5 py-2 bg-registry text-white rounded-md font-bold text-xs hover:bg-registry-hover transition-colors shadow-xs disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Saving...' : 'Save Bank Account'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
