import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Building, Users, Calendar, DollarSign, FileText, CreditCard } from 'lucide-react';
import { createExpense, listSites, listSuppliers, uploadDocument } from '../data/db';
import DocumentAttachmentField from '../components/DocumentAttachmentField';

export default function ExpenseFormPage({
  initialSiteId = null,
  initialSupplierId = null,
  initialCategory = null,
  onBack,
  onSaveSuccess,
  lang = 'en'
}) {
  const isUrdu = lang === 'ur';

  const [sites, setSites] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  const [formData, setFormData] = useState({
    siteId: initialSiteId || '',
    supplierId: initialSupplierId || '',
    category: initialCategory || 'Cement',
    itemDescription: '',
    amount: '',
    paymentMode: 'cash',
    quantity: '',
    unit: '',
    unitRate: '',
    billNo: '',
    vehicleNo: '',
    date: new Date().toISOString().split('T')[0],
    remarks: ''
  });

  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadEntities() {
      try {
        const [siteData, supData] = await Promise.all([
          listSites(),
          listSuppliers()
        ]);
        setSites(siteData || []);
        setSuppliers(supData || []);

        if (initialSiteId) setFormData(prev => ({ ...prev, siteId: initialSiteId }));
        if (initialSupplierId) setFormData(prev => ({ ...prev, supplierId: initialSupplierId }));
        if (initialCategory) setFormData(prev => ({ ...prev, category: initialCategory }));
      } catch (err) {
        setError('Failed to load options');
      } finally {
        setLoadingData(false);
      }
    }
    loadEntities();
  }, [initialSiteId, initialSupplierId, initialCategory]);

  const categories = [
    "Cement",
    "Steel",
    "Sand & Aggregate",
    "Labour",
    "Machinery",
    "Transport",
    "Electrical",
    "Plumbing",
    "Site Expenses",
    "Legal / Land",
    "Other"
  ];

  // Auto-calculate amount if quantity & unit rate entered
  useEffect(() => {
    const qty = parseFloat(formData.quantity);
    const rate = parseFloat(formData.unitRate);
    if (!isNaN(qty) && qty > 0 && !isNaN(rate) && rate > 0) {
      setFormData(prev => ({ ...prev, amount: (qty * rate).toString() }));
    }
  }, [formData.quantity, formData.unitRate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.siteId && !formData.supplierId) {
      setError('Please select either a Site or a Supplier for this entry.');
      return;
    }

    const numericAmount = parseFloat(formData.amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid entry amount greater than zero.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const created = await createExpense({
        siteId: formData.siteId || null,
        supplierId: formData.supplierId || null,
        category: formData.category,
        itemDescription: formData.itemDescription || formData.category,
        amount: numericAmount,
        paymentMode: formData.paymentMode,
        quantity: formData.quantity,
        unit: formData.unit,
        unitRate: formData.unitRate ? parseFloat(formData.unitRate) : null,
        billNo: formData.billNo,
        vehicleNo: formData.vehicleNo,
        date: formData.date,
        remarks: formData.remarks
      });

      if (attachments.length > 0 && created && created.id) {
        for (const file of attachments) {
          const fd = new FormData();
          fd.append('file', file);
          fd.append('title', file.name);
          fd.append('entityType', formData.siteId ? 'site' : (formData.supplierId ? 'supplier' : 'general'));
          fd.append('entityId', formData.siteId || formData.supplierId || 'erp');
          fd.append('expenseId', created.id);
          fd.append('category', formData.category);
          try {
            await uploadDocument(fd);
          } catch (docErr) {
            console.warn('Failed to upload document attachment:', docErr);
          }
        }
      }

      onSaveSuccess();
    } catch (err) {
      setError(err.message || 'Failed to record entry');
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
            {isUrdu ? "نیا اینٹری درج کریں" : "Record New Entry"}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            {isUrdu ? "سائٹ یا سپلائر کے خرچے کا مکمل اندراج" : "Enter complete entry details for Site or Supplier"}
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
          {/* Site Selection */}
          <div>
            <label htmlFor="siteId" className="block text-xs font-semibold text-ink mb-1">
              Development Site (Optional if Supplier selected)
            </label>
            <select
              id="siteId"
              name="siteId"
              value={formData.siteId}
              onChange={(e) => setFormData({ ...formData, siteId: e.target.value })}
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            >
              <option value="">-- No Site (General Expense) --</option>
              {sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          </div>

          {/* Supplier Selection */}
          <div>
            <label htmlFor="supplierId" className="block text-xs font-semibold text-ink mb-1">
              Supplier / Party (Optional if Site selected)
            </label>
            <select
              id="supplierId"
              name="supplierId"
              value={formData.supplierId}
              onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            >
              <option value="">-- No Supplier (Direct Cash) --</option>
              {suppliers.map((sup) => (
                <option key={sup.id} value={sup.id}>
                  {sup.name} ({sup.category})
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
                formData.paymentMode === 'cash'
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-ink'
                  : 'bg-workspace border-erp-border text-ink-muted hover:border-gray-400'
              }`}>
                <input
                  type="radio"
                  id="paymentModeCash"
                  name="paymentMode"
                  value="cash"
                  checked={formData.paymentMode === 'cash'}
                  onChange={() => setFormData({ ...formData, paymentMode: 'cash' })}
                  className="mt-0.5"
                />
                <div>
                  <p className="text-xs font-bold text-ink">Cash (Paid Immediately)</p>
                  <p className="text-[11px] text-ink-muted mt-0.5">
                    Paid on site immediately from company cash.
                  </p>
                </div>
              </label>

              <label className={`p-3 rounded-md border cursor-pointer flex items-start gap-3 transition-all ${
                formData.paymentMode === 'credit'
                  ? 'bg-amber-500/10 border-amber-500/40 text-ink'
                  : 'bg-workspace border-erp-border text-ink-muted hover:border-gray-400'
              }`}>
                <input
                  type="radio"
                  id="paymentModeCredit"
                  name="paymentMode"
                  value="credit"
                  checked={formData.paymentMode === 'credit'}
                  onChange={() => setFormData({ ...formData, paymentMode: 'credit' })}
                  className="mt-0.5"
                />
                <div>
                  <p className="text-xs font-bold text-ink">Credit / Udhaar</p>
                  <p className="text-[11px] text-ink-muted mt-0.5">
                    Expense billed to supplier ledger or site pending liability.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Category */}
          <div>
            <label htmlFor="category" className="block text-xs font-semibold text-ink mb-1">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              id="category"
              name="category"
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

          {/* Amount */}
          <div>
            <label htmlFor="amount" className="block text-xs font-semibold text-ink mb-1">
              Total Amount (Rs.) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <DollarSign className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="number"
                id="amount"
                name="amount"
                required
                min="1"
                step="any"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                placeholder="e.g. 50000"
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-bold text-sm"
              />
            </div>
          </div>

          {/* Expense Description */}
          <div className="md:col-span-2">
            <label htmlFor="itemDescription" className="block text-xs font-semibold text-ink mb-1">
              Expense Item Description / Particulars
            </label>
            <input
              type="text"
              id="itemDescription"
              name="itemDescription"
              value={formData.itemDescription}
              onChange={(e) => setFormData({ ...formData, itemDescription: e.target.value })}
              placeholder="e.g. 100 Bags Cement delivered at Site A"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            />
          </div>

          {/* Quantity & Unit Rate (Optional Breakdown) */}
          <div>
            <label htmlFor="quantity" className="block text-xs font-semibold text-ink mb-1">
              Quantity & Unit (Optional)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                id="quantity"
                name="quantity"
                step="any"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                placeholder="Qty (e.g. 100)"
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
              <input
                type="text"
                id="unit"
                name="unit"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                placeholder="Unit (Bags, Tons)"
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* Unit Rate */}
          <div>
            <label htmlFor="unitRate" className="block text-xs font-semibold text-ink mb-1">
              Unit Rate (Rs.) (Optional)
            </label>
            <input
              type="number"
              id="unitRate"
              name="unitRate"
              step="any"
              value={formData.unitRate}
              onChange={(e) => setFormData({ ...formData, unitRate: e.target.value })}
              placeholder="Rate per unit (e.g. 500)"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            />
          </div>

          {/* Bill / Invoice # */}
          <div>
            <label htmlFor="billNo" className="block text-xs font-semibold text-ink mb-1">
              Bill / Invoice #
            </label>
            <input
              type="text"
              id="billNo"
              name="billNo"
              value={formData.billNo}
              onChange={(e) => setFormData({ ...formData, billNo: e.target.value })}
              placeholder="e.g. INV-9042"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-mono"
            />
          </div>

          {/* Vehicle # */}
          <div>
            <label htmlFor="vehicleNo" className="block text-xs font-semibold text-ink mb-1">
              Vehicle #
            </label>
            <input
              type="text"
              id="vehicleNo"
              name="vehicleNo"
              value={formData.vehicleNo}
              onChange={(e) => setFormData({ ...formData, vehicleNo: e.target.value })}
              placeholder="e.g. LES-18-442"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry font-mono"
            />
          </div>

          {/* Date */}
          <div>
            <label htmlFor="expenseDate" className="block text-xs font-semibold text-ink mb-1">
              Date <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="date"
                id="expenseDate"
                name="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* Remarks */}
          <div className="md:col-span-2">
            <label htmlFor="remarks" className="block text-xs font-semibold text-ink mb-1">
              Remarks & Additional Notes
            </label>
            <input
              type="text"
              id="remarks"
              name="remarks"
              value={formData.remarks}
              onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
              placeholder="Additional notes..."
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            />
          </div>

          {/* Document Attachment Field */}
          <div className="md:col-span-2 pt-2">
            <DocumentAttachmentField
              files={attachments}
              onChange={setAttachments}
              label="Supporting Documents / Bills"
              description="Attach material bills, supplier invoices, receipts, screenshots, or photos"
            />
          </div>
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
            <span>{loading ? 'Recording...' : 'Record Entry'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
