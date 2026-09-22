import React, { useState } from 'react';
import { ArrowLeft, Save, Building, MapPin, DollarSign, Layers } from 'lucide-react';
import { createSite, updateSite } from '../data/db';

export default function SiteFormPage({
  site = null,
  onBack,
  onSaveSuccess,
  lang = 'en'
}) {
  const isUrdu = lang === 'ur';
  const isEdit = Boolean(site && site.id);

  const [formData, setFormData] = useState({
    name: site?.name || '',
    code: site?.code || '',
    location: site?.location || '',
    landArea: site?.landArea || '',
    budget: site?.budget || '',
    status: site?.status || 'active'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Site Name is required');
      return;
    }
    if (!formData.code.trim()) {
      setError('Site Code is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const bVal = formData.budget ? parseFloat(formData.budget) : 0;
      if (isEdit) {
        await updateSite(site.id, {
          name: formData.name,
          code: formData.code,
          location: formData.location,
          landArea: formData.landArea,
          budget: bVal,
          status: formData.status
        });
      } else {
        await createSite({
          name: formData.name,
          code: formData.code,
          location: formData.location,
          landArea: formData.landArea,
          budget: bVal
        });
      }
      onSaveSuccess();
    } catch (err) {
      setError(err.message || 'Failed to save site');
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
            {isEdit ? (isUrdu ? "تعمیراتی سائٹ ترمیم کریں" : "Edit Construction Site") : (isUrdu ? "نئی تعمیراتی سائٹ شامل کریں" : "Add New Construction Site")}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            {isUrdu ? "سائٹ کا نام، کوڈ، رقبہ اور تخمینہ بجٹ درج کریں" : "Specify project site name, identification code, location and estimated total budget"}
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
          {/* Site Code */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Site Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              placeholder="e.g. SITE-01"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry uppercase font-mono"
            />
          </div>

          {/* Site Name */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-ink mb-1">
              Site Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Building className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Gulberg Heights Commercial Plaza"
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* Location */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-ink mb-1">
              Location / Address
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g. Plot 45, Main Boulevard, Gulberg III, Lahore"
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* Land Area */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Land Area / Size
            </label>
            <div className="relative">
              <Layers className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="text"
                value={formData.landArea}
                onChange={(e) => setFormData({ ...formData, landArea: e.target.value })}
                placeholder="e.g. 4 Kanal / 10 Marla / 20,000 SqFt"
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* Total Budget */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Estimated Total Budget (Rs.)
            </label>
            <div className="relative">
              <DollarSign className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="number"
                min="0"
                step="any"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                placeholder="e.g. 50000000"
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
            <span>{loading ? 'Saving...' : 'Save Site'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
