import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Users, Building, Phone, User, MapPin } from 'lucide-react';
import { createSupplier, updateSupplier } from '../data/db';

export default function SupplierFormPage({
  supplier = null,
  onBack,
  onSaveSuccess,
  lang = 'en'
}) {
  const isUrdu = lang === 'ur';
  const isEdit = Boolean(supplier && supplier.id);

  const [formData, setFormData] = useState({
    name: supplier?.name || '',
    category: supplier?.category || 'Cement',
    phone: supplier?.phone || '',
    person: supplier?.person || '',
    address: supplier?.address || '',
    status: supplier?.status || 'active'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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
    "General Vendor",
    "Other"
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Supplier / Party Name is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (isEdit) {
        await updateSupplier(supplier.id, formData);
      } else {
        await createSupplier(formData);
      }
      onSaveSuccess();
    } catch (err) {
      setError(err.message || 'Failed to save supplier');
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
            {isEdit ? (isUrdu ? "سپلائر ترمیم کریں" : "Edit Supplier") : (isUrdu ? "نیا سپلائر شامل کریں" : "Add New Supplier")}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            {isUrdu ? "سپلائر کے مکمل کوائف اور زمرہ کا اندراج کریں" : "Enter complete supplier details, contact info and expense category"}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
          {error}
        </div>
      )}

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="bg-surface rounded-erp border border-erp-border p-6 shadow-erp space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Supplier Name */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-ink mb-1">
              Supplier / Party Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Building className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Al-Madina Cement Store"
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Primary Category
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

          {/* Contact Person */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Contact Person
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="text"
                value={formData.person}
                onChange={(e) => setFormData({ ...formData, person: e.target.value })}
                placeholder="e.g. Haji Rashid Ali"
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="e.g. 0300-1234567"
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* Status */}
          {isEdit && (
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          )}

          {/* Address */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-ink mb-1">
              Office / Shop Address
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="e.g. Shop # 14, Main Cement Market, G.T. Road"
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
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
            <span>{loading ? 'Saving...' : 'Save Supplier'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
