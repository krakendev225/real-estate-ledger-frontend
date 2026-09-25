import React, { useState, useEffect } from 'react';
import { Search, Plus, Folder, FileText, ExternalLink, Download, Trash2, AlertCircle, CheckCircle2, Filter } from 'lucide-react';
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
  const [activeTab, setActiveTab] = useState('All'); // 'All', 'Project Sites', 'Payments', 'Properties', 'Employees', 'Suppliers', 'Banks'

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

  const tabs = [
    { id: 'All', label: 'All Documents' },
    { id: 'Project Sites', label: 'Project Sites' },
    { id: 'Payments', label: 'Payments' },
    { id: 'Properties', label: 'Properties' },
    { id: 'Employees', label: 'Employees' },
    { id: 'Suppliers', label: 'Suppliers' },
    { id: 'Banks', label: 'Banks' }
  ];

  const filteredDocuments = documents.filter((doc) => {
    // Entity Tab Filter
    if (activeTab === 'Project Sites' && doc.entityType !== 'site') return false;
    if (activeTab === 'Properties' && doc.entityType !== 'property') return false;
    if (activeTab === 'Suppliers' && doc.entityType !== 'supplier') return false;
    if (activeTab === 'Employees' && doc.entityType !== 'employee') return false;
    if (activeTab === 'Banks' && doc.entityType !== 'bank') return false;
    if (activeTab === 'Payments' && doc.entityType !== 'payment' && !doc.paymentId) return false;

    // Search Query Filter
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchTitle = (doc.title || '').toLowerCase().includes(q);
    const matchFile = (doc.fileName || doc.storedName || '').toLowerCase().includes(q);
    const matchEntity = (doc.entityName || '').toLowerCase().includes(q);
    const matchRef = (doc.referenceNo || '').toLowerCase().includes(q);
    return matchTitle || matchFile || matchEntity || matchRef;
  });

  const getEntityBadge = (doc) => {
    const eType = (doc.entityType || '').toLowerCase();
    if (eType === 'site') return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-700 border border-emerald-200">Site: {doc.entityName || doc.entityId}</span>;
    if (eType === 'property') return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-700 border border-blue-200">Property: {doc.entityName || doc.entityId}</span>;
    if (eType === 'supplier') return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/10 text-purple-700 border border-purple-200">Supplier: {doc.entityName || doc.entityId}</span>;
    if (eType === 'employee') return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-700 border border-amber-200">Employee: {doc.entityName || doc.entityId}</span>;
    if (eType === 'bank') return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-700 border border-indigo-200">Bank: {doc.entityName || doc.entityId}</span>;
    if (eType === 'payment') return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-500/10 text-teal-700 border border-teal-200">Payment: {doc.referenceNo || doc.entityId}</span>;
    return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-500/10 text-gray-700 border border-gray-200">General Record</span>;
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
            {isUrdu ? "سائٹس، پراپرٹیز، سپلائرز اور ملازمین کی تمام دستاویزات کا محفوظ ترین سٹوریج" : "Central persistent document repository with entity category filtering & storage status tracking"}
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

      {/* Filter Category Tabs Bar */}
      <div className="flex items-center gap-1 border-b border-erp-border pb-2 overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          let count = documents.length;
          if (tab.id === 'Project Sites') count = documents.filter(d => d.entityType === 'site').length;
          else if (tab.id === 'Properties') count = documents.filter(d => d.entityType === 'property').length;
          else if (tab.id === 'Suppliers') count = documents.filter(d => d.entityType === 'supplier').length;
          else if (tab.id === 'Employees') count = documents.filter(d => d.entityType === 'employee').length;
          else if (tab.id === 'Banks') count = documents.filter(d => d.entityType === 'bank').length;
          else if (tab.id === 'Payments') count = documents.filter(d => d.entityType === 'payment' || d.paymentId).length;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-all shrink-0 ${
                isActive
                  ? 'bg-registry text-white shadow-xs'
                  : 'bg-surface text-ink-muted hover:text-ink hover:bg-workspace border border-erp-border'
              }`}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="relative w-full max-w-sm">
        <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-ink-light" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={isUrdu ? "عنوان یا فائل تلاش کریں..." : "Search document title, filename, or ref..."}
          className="w-full pl-9 pr-3 py-1.5 bg-surface border border-erp-border rounded-md text-ink text-xs focus:outline-none focus:border-registry shadow-xs"
        />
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
            Loading document cabinet...
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="p-8 text-center text-ink-muted italic text-xs">
            No documents found matching category "{activeTab}".
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-erp-border bg-workspace text-ink-muted font-bold text-[11px] uppercase">
                  <th className="p-3">Document Title</th>
                  <th className="p-3">Category</th>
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
                            <p className="text-[11px] text-ink-muted font-mono">{doc.fileName || doc.storedName || 'document'}</p>
                          </div>
                        </div>
                      </td>

                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-workspace border border-erp-border text-ink-muted uppercase">
                          {doc.category || doc.docType || 'General'}
                        </span>
                      </td>

                      <td className="p-3">
                        {getEntityBadge(doc)}
                      </td>

                      <td className="p-3 text-ink-muted font-mono text-[11px]">
                        {doc.dateAdded ? String(doc.dateAdded).split('T')[0] : (doc.createdAt ? String(doc.createdAt).split('T')[0] : '-')}
                      </td>

                      <td className="p-3 text-center">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                          isAvailable ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-200' : 'bg-amber-500/10 text-amber-600 border border-amber-200'
                        }`}>
                          {isAvailable ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                          {isAvailable ? 'Stored' : 'Legacy Record'}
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
