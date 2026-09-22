import React, { useState, useEffect } from 'react';
import { Search, Plus, Folder, FileText, ExternalLink, Download, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { listDocuments, deleteDocument, getDocumentViewUrl, getDocumentDownloadUrl } from '../data/db';

export default function DocumentsView({
  onOpenUploadDocument,
  lang = 'en',
  currentUser
}) {
  const isUrdu = lang === 'ur';

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [docTypeFilter, setDocTypeFilter] = useState('all');
  const [entityTypeFilter, setEntityTypeFilter] = useState('all');

  const fetchDocs = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listDocuments();
      setDocuments(data || []);
    } catch (err) {
      setError(err.message || 'Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const handleDelete = async (docId, title, e) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete document "${title}"?`)) return;

    try {
      await deleteDocument(docId);
      fetchDocs();
    } catch (err) {
      alert(err.message || 'Failed to delete document');
    }
  };

  const docTypes = [
    { value: 'all', label: 'All Document Types' },
    { value: 'agreement', label: 'Agreement / Contract' },
    { value: 'ownership', label: 'Ownership / Registry' },
    { value: 'electricity', label: 'Electricity / Utility' },
    { value: 'noc', label: 'NOC / Approval' },
    { value: 'invoice', label: 'Invoice / Bill' },
    { value: 'salary_slip', label: 'Salary Slip' },
    { value: 'other', label: 'Other Document' }
  ];

  const filteredDocuments = documents.filter((doc) => {
    if (docTypeFilter !== 'all' && doc.docType !== docTypeFilter) return false;

    if (entityTypeFilter === 'site' && !doc.siteId) return false;
    if (entityTypeFilter === 'property' && !doc.propertyId) return false;
    if (entityTypeFilter === 'supplier' && !doc.supplierId) return false;
    if (entityTypeFilter === 'employee' && !doc.employeeId) return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchTitle = (doc.title || '').toLowerCase().includes(q);
    const matchFile = (doc.fileName || doc.filename || '').toLowerCase().includes(q);
    const matchSite = (doc.siteName || '').toLowerCase().includes(q);
    const matchProperty = (doc.propertyTitle || '').toLowerCase().includes(q);
    const matchSupplier = (doc.supplierName || '').toLowerCase().includes(q);
    const matchEmployee = (doc.employeeName || '').toLowerCase().includes(q);
    return matchTitle || matchFile || matchSite || matchProperty || matchSupplier || matchEmployee;
  });

  const renderEntityLink = (doc) => {
    if (doc.siteName) return <span className="text-emerald-700 font-semibold">Site: {doc.siteName}</span>;
    if (doc.propertyTitle) return <span className="text-blue-700 font-semibold">Property: {doc.propertyTitle}</span>;
    if (doc.supplierName) return <span className="text-purple-700 font-semibold">Supplier: {doc.supplierName}</span>;
    if (doc.employeeName) return <span className="text-amber-700 font-semibold">Employee: {doc.employeeName}</span>;
    return <span className="text-gray-500 italic">General ERP File</span>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-erp-border pb-4">
        <div>
          <h1 className={`text-xl sm:text-2xl font-bold text-ink tracking-tight ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
            {isUrdu ? "مرکزی دستاویزات کیبنٹ" : "Central Unified Document Cabinet"}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            {isUrdu ? "سائٹس، پراپرٹیز، سپلائرز اور ملازمین کی تمام دستاویزات کا محفوظ ترین سٹوریج" : "Central persistent document repository with secure storage & verified file availability tracking"}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onOpenUploadDocument && onOpenUploadDocument()}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-registry text-white rounded-md font-bold text-xs hover:bg-registry-hover transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isUrdu ? "+ دستاویز اپ لوڈ کریں" : "+ Upload Document"}</span>
          </button>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Search */}
        <div className="relative w-full">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-ink-light" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isUrdu ? "عنوان یا فائل تلاش کریں..." : "Search document title or file name..."}
            className="w-full pl-9 pr-3 py-1.5 bg-surface border border-erp-border rounded-md text-ink text-xs focus:outline-none focus:border-registry shadow-xs"
          />
        </div>

        {/* Entity Type Filter */}
        <select
          value={entityTypeFilter}
          onChange={(e) => setEntityTypeFilter(e.target.value)}
          className="px-3 py-1.5 bg-surface border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
        >
          <option value="all">All Entities (Sites, Properties, Suppliers, Employees)</option>
          <option value="site">Site Documents Only</option>
          <option value="property">Property Documents Only</option>
          <option value="supplier">Supplier Documents Only</option>
          <option value="employee">Employee Documents Only</option>
        </select>

        {/* Document Type Filter */}
        <select
          value={docTypeFilter}
          onChange={(e) => setDocTypeFilter(e.target.value)}
          className="px-3 py-1.5 bg-surface border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-registry"
        >
          {docTypes.map((dt) => (
            <option key={dt.value} value={dt.value}>{dt.label}</option>
          ))}
        </select>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
          {error}
        </div>
      )}

      {/* Table Container */}
      <div className="bg-surface rounded-erp border border-erp-border shadow-erp overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-ink-muted text-xs">
            Loading cabinet files...
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="p-8 text-center text-ink-muted italic text-xs">
            No documents found matching the filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-erp-border bg-workspace text-ink-muted font-bold text-[11px] uppercase">
                  <th className="p-3">Document Title</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Associated Entity</th>
                  <th className="p-3">Uploaded Date</th>
                  <th className="p-3 text-center">Storage Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-erp-border">
                {filteredDocuments.map((doc) => {
                  const isAvailable = doc.fileAvailable !== false;

                  return (
                    <tr key={doc.id} className="hover:bg-concrete/50 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-registry shrink-0" />
                          <div>
                            <p className="font-bold text-ink text-xs">{doc.title}</p>
                            <p className="text-[11px] text-ink-muted font-mono">{doc.fileName || doc.filename}</p>
                          </div>
                        </div>
                      </td>

                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-workspace border border-erp-border text-ink-muted uppercase">
                          {doc.docType || 'other'}
                        </span>
                      </td>

                      <td className="p-3">
                        {renderEntityLink(doc)}
                      </td>

                      <td className="p-3 text-ink-muted font-mono text-[11px]">
                        {doc.uploadedAt ? doc.uploadedAt.split('T')[0] : (doc.created_at ? doc.created_at.split('T')[0] : '-')}
                      </td>

                      <td className="p-3 text-center">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                          isAvailable ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-200' : 'bg-amber-500/10 text-amber-600 border border-amber-200'
                        }`}>
                          {isAvailable ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                          {isAvailable ? 'Stored' : 'Legacy / Missing'}
                        </span>
                      </td>

                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href={getDocumentViewUrl(doc.id)}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 px-2.5 py-1 bg-workspace hover:bg-concrete border border-erp-border text-ink rounded text-xs font-semibold transition-colors"
                            title="View File inline"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> View
                          </a>
                          <a
                            href={getDocumentDownloadUrl(doc.id)}
                            download
                            className="flex items-center gap-1 px-2.5 py-1 bg-registry text-white rounded text-xs font-bold hover:bg-registry-hover transition-colors"
                            title="Download File"
                          >
                            <Download className="w-3.5 h-3.5" /> Download
                          </a>
                          {currentUser?.role === 'admin' && (
                            <button
                              onClick={(e) => handleDelete(doc.id, doc.title, e)}
                              className="p-1.5 text-ink-muted hover:text-red-500 hover:bg-concrete rounded transition-colors"
                              title="Delete Document"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
