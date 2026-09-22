import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Building, Users, Calendar, DollarSign, FileText, CreditCard } from 'lucide-react';
import { createExpense, listSuppliers, listSites } from '../data/db';

export default function SupplierExpensePage({
  initialSupplierId = null,
  onBack,
  onSaveSuccess,
  lang = 'en'
}) {
  const isUrdu = lang === 'ur';

  const [suppliers, setSuppliers] = useState([]);
  const [sites, setSites] = useState([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(true);

  const [formData, setFormData] = useState({
    supplierId: initialSupplierId || '',
    siteId: '',
    category: 'Cement',
    itemDescription: '',
    amount: '',
    paymentMode: 'credit',
    billNo: '',
    vehicleNo: '',
    date: new Date().toISOString().split('T')[0],
    remarks: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [supData, siteData] = await Promise.all([
          listSuppliers(),
          listSites()
        ]);
        setSuppliers(supData || []);
        setSites(siteData || []);
        if (initialSupplierId && !formData.supplierId) {
          setFormData(prev => ({ ...prev, supplierId: initialSupplierId }));
        } else if (supData && supData.length > 0 && !formData.supplierId) {
          setFormData(prev => ({ ...prev, supplierId: supData[0].id }));
        }
      } catch (err) {
        setError('Failed to load suppliers');
      } finally {
        setLoadingSuppliers(false);
      }
    }
    loadData();
  }, [initialSupplierId]);

  const categories = [
    "Cement",
    "Steel",
    "Sand & Aggregate",
    "Labour",
    "Machinery",
    "Transport",
    "Electrical",
    "Plumbing",
    "Legal / Land",
    "Site Expenses",
    "Other"
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.supplierId) {
      setError('Please select a supplier');
      return;
    }
    const numericAmount = parseFloat(formData.amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await createExpense({
        supplierId: formData.supplierId,
        siteId: formData.siteId || null,
        category: formData.category,
        itemDescription: formData.itemDescription || formData.category,
        amount: numericAmount,
        paymentMode: formData.paymentMode,
        billNo: formData.billNo,
        vehicleNo: formData.vehicleNo,
        date: formData.date,
        remarks: formData.remarks
      });
      onSaveSuccess();
    } catch (err) {
      setError(err.message || 'Failed to record supplier expense');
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
            {isUrdu ? "سپلائر خرچہ درج کریں" : "Record Supplier Expense"}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            {isUrdu ? "سپلائر کے کریڈٹ یا کیش خرچے کا فوری اندراج" : "Add bill/material expense to supplier ledger (Credit or Immediate Cash)"}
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
          {/* Supplier Selection */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-ink mb-1">
              Supplier / Vendor <span className="text-red-500">*</span>
            </label>
            <select
              required
              value={formData.supplierId}
              onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            >
              <option value="">-- Select Supplier --</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.category})
                </option>
              ))}
            </select>
          </div>

          {/* Payment Mode Selection */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-ink mb-2">
              Payment Mode <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className={`p-3 rounded-md border cursor-pointer flex items-start gap-3 transition-all ${
                formData.paymentMode === 'credit'
                  ? 'bg-amber-500/10 border-amber-500/40 text-ink'
                  : 'bg-workspace border-erp-border text-ink-muted hover:border-gray-400'
              }`}>
                <input
                  type="radio"
                  name="paymentMode"
                  value="credit"
                  checked={formData.paymentMode === 'credit'}
                  onChange={() => setFormData({ ...formData, paymentMode: 'credit' })}
                  className="mt-0.5"
                />
                <div>
                  <p className="text-xs font-bold text-ink">Credit / Udhaar Expense</p>
                  <p className="text-[11px] text-ink-muted mt-0.5">
                    Supplier credit outstanding increases. Payment to be settled later.
                  </p>
                </div>
              </label>

              <label className={`p-3 rounded-md border cursor-pointer flex items-start gap-3 transition-all ${
                formData.paymentMode === 'cash'
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-ink'
                  : 'bg-workspace border-erp-border text-ink-muted hover:border-gray-400'
              }`}>
                <input
                  type="radio"
                  name="paymentMode"
                  value="cash"
                  checked={formData.paymentMode === 'cash'}
                  onChange={() => setFormData({ ...formData, paymentMode: 'cash' })}
                  className="mt-0.5"
                />
                <div>
                  <p className="text-xs font-bold text-ink">Cash Paid Immediately</p>
                  <p className="text-[11px] text-ink-muted mt-0.5">
                    Paid immediately from company cash. Supplier outstanding balance unchanged.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Amount (Rs.) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <DollarSign className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="number"
                required
                min="1"
                step="any"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                placeholder="e.g. 100000"
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Associated Site (Optional) */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Associated Site (Optional)
            </label>
            <select
              value={formData.siteId}
              onChange={(e) => setFormData({ ...formData, siteId: e.target.value })}
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            >
              <option value="">-- No Site (General Supplier Expense) --</option>
              {sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          </div>

          {/* Expense Description */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Expense Item Description
            </label>
            <input
              type="text"
              value={formData.itemDescription}
              onChange={(e) => setFormData({ ...formData, itemDescription: e.target.value })}
              placeholder="e.g. 50 Bags Ordinary Portland Cement"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            />
          </div>

          {/* Bill / Invoice # */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Bill / Bilty #
            </label>
            <input
              type="text"
              value={formData.billNo}
              onChange={(e) => setFormData({ ...formData, billNo: e.target.value })}
              placeholder="e.g. INV-9042"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            />
          </div>

          {/* Vehicle # */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Vehicle #
            </label>
            <input
              type="text"
              value={formData.vehicleNo}
              onChange={(e) => setFormData({ ...formData, vehicleNo: e.target.value })}
              placeholder="e.g. LES-18-442"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            />
          </div>

          {/* Date */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Date <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* Remarks */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-ink mb-1">
              Remarks
            </label>
            <input
              type="text"
              value={formData.remarks}
              onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
              placeholder="Additional notes..."
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            />
          </div>
        </div>

        {/* Action buttons */}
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
            <span>{loading ? 'Saving...' : 'Record Expense'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
