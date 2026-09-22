import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Building, MapPin, DollarSign } from 'lucide-react';
import { createProperty, updateProperty, listSites } from '../data/db';

export default function PropertyFormPage({
  property = null,
  onBack,
  onSaveSuccess,
  lang = 'en'
}) {
  const isUrdu = lang === 'ur';
  const isEdit = Boolean(property && property.id);

  const [sites, setSites] = useState([]);
  const [formData, setFormData] = useState({
    title: property?.title || '',
    code: property?.code || '',
    propertyType: property?.propertyType || 'Plot',
    siteId: property?.siteId || '',
    location: property?.location || '',
    totalValue: property?.totalValue || '',
    description: property?.description || '',
    status: property?.status || 'active'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadSites() {
      try {
        const sList = await listSites();
        setSites(sList || []);
      } catch (err) {
        console.error('Failed to load sites in property form', err);
      }
    }
    loadSites();
  }, []);

  const propertyTypes = [
    "Plot",
    "Commercial Building",
    "Residential House",
    "Apartment / Flat",
    "Agricultural Land",
    "Industrial Land",
    "Other Asset"
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError('Property Title is required');
      return;
    }
    if (!formData.code.trim()) {
      setError('Property Code is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const val = formData.totalValue ? parseFloat(formData.totalValue) : 0;
      if (isEdit) {
        await updateProperty(property.id, {
          name: formData.title,
          title: formData.title,
          code: formData.code,
          propertyType: formData.propertyType,
          siteId: formData.siteId || null,
          location: formData.location,
          totalValue: val,
          description: formData.description,
          status: formData.status
        });
      } else {
        await createProperty({
          name: formData.title,
          title: formData.title,
          code: formData.code,
          propertyType: formData.propertyType,
          siteId: formData.siteId || null,
          location: formData.location,
          totalValue: val,
          description: formData.description
        });
      }
      onSaveSuccess();
    } catch (err) {
      setError(err.message || 'Failed to save property');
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
            {isEdit ? (isUrdu ? "پراپرٹی کی معلومات ترمیم کریں" : "Edit Property") : (isUrdu ? "نئی پراپرٹی کا اندراج" : "Add New Property")}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            {isUrdu ? "جائیداد کا کوڈ، قسم، سائٹ اور مالیاتی تفصیلات درج کریں" : "Specify asset code, property classification, location and value"}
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
          {/* Property Code */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Property Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              placeholder="e.g. PLOT-104-A"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry uppercase font-mono"
            />
          </div>

          {/* Property Classification / Type */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Property Type <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.propertyType}
              onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            >
              {propertyTypes.map((pt) => (
                <option key={pt} value={pt}>{pt}</option>
              ))}
            </select>
          </div>

          {/* Title */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-ink mb-1">
              Property Title / Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Building className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Commercial Plot 104 Block A"
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* Associated Site */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Associated Development Site (Optional)
            </label>
            <select
              value={formData.siteId}
              onChange={(e) => setFormData({ ...formData, siteId: e.target.value })}
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            >
              <option value="">-- No Associated Site --</option>
              {sites.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))}
            </select>
          </div>

          {/* Total Value */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Estimated Value / Price (Rs.)
            </label>
            <div className="relative">
              <DollarSign className="w-4 h-4 absolute left-3 top-2.5 text-ink-light" />
              <input
                type="number"
                min="0"
                step="any"
                value={formData.totalValue}
                onChange={(e) => setFormData({ ...formData, totalValue: e.target.value })}
                placeholder="e.g. 15000000"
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
                placeholder="e.g. Sector F-11/3, Islamabad"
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

          {/* Description */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-ink mb-1">
              Description & Notes
            </label>
            <textarea
              rows="3"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Additional property details..."
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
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
            <span>{loading ? 'Saving...' : 'Save Property'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
