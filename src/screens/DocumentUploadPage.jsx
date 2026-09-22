import React, { useState, useEffect } from 'react';
import { ArrowLeft, Upload, FileText, Folder, CheckCircle } from 'lucide-react';
import { uploadDocument, listSites, listProperties, listSuppliers, listEmployees } from '../data/db';

export default function DocumentUploadPage({
  initialSiteId = null,
  initialPropertyId = null,
  initialSupplierId = null,
  initialEmployeeId = null,
  onBack,
  onSaveSuccess,
  lang = 'en'
}) {
  const isUrdu = lang === 'ur';

  const [selectedFile, setSelectedFile] = useState(null);
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState('agreement');
  const [entityType, setEntityType] = useState(() => {
    if (initialSiteId) return 'site';
    if (initialPropertyId) return 'property';
    if (initialSupplierId) return 'supplier';
    if (initialEmployeeId) return 'employee';
    return 'none';
  });

  const [siteId, setSiteId] = useState(initialSiteId || '');
  const [propertyId, setPropertyId] = useState(initialPropertyId || '');
  const [supplierId, setSupplierId] = useState(initialSupplierId || '');
  const [employeeId, setEmployeeId] = useState(initialEmployeeId || '');
  const [description, setDescription] = useState('');

  const [sites, setSites] = useState([]);
  const [properties, setProperties] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadEntities() {
      try {
        const [s, p, sup, emp] = await Promise.all([
          listSites(),
          listProperties(),
          listSuppliers(),
          listEmployees()
        ]);
        setSites(s || []);
        setProperties(p || []);
        setSuppliers(sup || []);
        setEmployees(emp || []);
      } catch (err) {
        console.error('Failed to load entity lookup options', err);
      }
    }
    loadEntities();
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      if (!title) {
        // remove extension for clean title default
        const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
        setTitle(baseName);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a document file to upload');
      return;
    }
    if (!title.trim()) {
      setError('Document Title is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('title', title);
      formData.append('docType', docType);
      formData.append('description', description);

      if (entityType === 'site' && siteId) formData.append('siteId', siteId);
      if (entityType === 'property' && propertyId) formData.append('propertyId', propertyId);
      if (entityType === 'supplier' && supplierId) formData.append('supplierId', supplierId);
      if (entityType === 'employee' && employeeId) formData.append('employeeId', employeeId);

      await uploadDocument(formData);
      onSaveSuccess();
    } catch (err) {
      setError(err.message || 'Failed to upload document');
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
            {isUrdu ? "دستاویز اپ لوڈ کریں" : "Upload Document File"}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            {isUrdu ? "سائٹ، پراپرٹی، سپلائر یا ملازم کی سرکاری فائل یا معاہدہ اپ لوڈ کریں" : "Attach PDF, Image or Document file to central cabinet or linked entity"}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-surface rounded-erp border border-erp-border p-6 shadow-erp space-y-5">
        {/* File Picker */}
        <div>
          <label className="block text-xs font-semibold text-ink mb-1">
            Select Document File (PDF, Image, DOCX) <span className="text-red-500">*</span>
          </label>
          <div className="border-2 border-dashed border-erp-border hover:border-registry rounded-erp p-6 text-center bg-workspace transition-colors cursor-pointer">
            <input
              type="file"
              required
              onChange={handleFileChange}
              className="hidden"
              id="document-file-input"
              accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
            />
            <label htmlFor="document-file-input" className="cursor-pointer space-y-2 block">
              <Upload className="w-8 h-8 mx-auto text-registry" />
              {selectedFile ? (
                <div className="flex items-center justify-center gap-2 text-emerald-600 font-bold text-xs">
                  <CheckCircle className="w-4 h-4" />
                  <span>Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)</span>
                </div>
              ) : (
                <div>
                  <p className="text-xs font-bold text-ink">Click to Browse or Drag & Drop File</p>
                  <p className="text-[11px] text-ink-muted">Supports PDF, PNG, JPG, DOCX (Max 25MB)</p>
                </div>
              )}
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Document Title */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-ink mb-1">
              Document Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Land Registry Agreement 2026"
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            />
          </div>

          {/* Document Classification */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Document Category <span className="text-red-500">*</span>
            </label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            >
              <option value="agreement">Agreement / Contract</option>
              <option value="ownership">Ownership / Title Deed</option>
              <option value="electricity">Electricity / WAPDA / Utilities</option>
              <option value="noc">NOC / Govt Approval</option>
              <option value="invoice">Supplier Bill / Invoice</option>
              <option value="salary_slip">Salary Slip / Payroll</option>
              <option value="other">Other Document</option>
            </select>
          </div>

          {/* Entity Association Type */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Link to Entity (Optional)
            </label>
            <select
              value={entityType}
              onChange={(e) => setEntityType(e.target.value)}
              className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
            >
              <option value="none">-- General ERP Cabinet (Unlinked) --</option>
              <option value="site">Link to Development Site</option>
              <option value="property">Link to Real Estate Property</option>
              <option value="supplier">Link to Supplier / Vendor</option>
              <option value="employee">Link to Employee</option>
            </select>
          </div>

          {/* Entity Specific Selectors */}
          {entityType === 'site' && (
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-ink mb-1">
                Select Site
              </label>
              <select
                value={siteId}
                onChange={(e) => setSiteId(e.target.value)}
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              >
                <option value="">-- Select Site --</option>
                {sites.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
              </select>
            </div>
          )}

          {entityType === 'property' && (
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-ink mb-1">
                Select Property
              </label>
              <select
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              >
                <option value="">-- Select Property --</option>
                {properties.map(p => <option key={p.id} value={p.id}>{p.title} ({p.code})</option>)}
              </select>
            </div>
          )}

          {entityType === 'supplier' && (
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-ink mb-1">
                Select Supplier
              </label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              >
                <option value="">-- Select Supplier --</option>
                {suppliers.map(sup => <option key={sup.id} value={sup.id}>{sup.name} ({sup.category})</option>)}
              </select>
            </div>
          )}

          {entityType === 'employee' && (
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-ink mb-1">
                Select Employee
              </label>
              <select
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="w-full px-3 py-2 bg-workspace border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
              >
                <option value="">-- Select Employee --</option>
                {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name} ({emp.designation || 'Staff'})</option>)}
              </select>
            </div>
          )}

          {/* Description */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-ink mb-1">
              Description & Summary Notes
            </label>
            <textarea
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Additional document summary..."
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
            <Upload className="w-4 h-4" />
            <span>{loading ? 'Uploading...' : 'Upload Document'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
