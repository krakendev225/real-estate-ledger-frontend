import React, { useState, useEffect } from 'react';
import { 
  X, Plus, FileText, Image as ImageIcon, Trash2, 
  Eye, Check, Folder, AlertCircle, Calendar, FileCheck 
} from 'lucide-react';
import { listSiteDocuments, createSiteDocument, deleteSiteDocument } from '../data/db';

const DOCUMENT_CATEGORIES = [
  'All',
  'Ownership papers',
  'Land documents',
  'Electricity papers',
  'Approvals',
  'Agreements',
  'Site-related correspondence',
  'Other'
];

export default function SiteDocumentsModal({
  isOpen,
  onClose,
  site,
  lang = 'en',
  onDocumentsUpdated,
  currentUser
}) {
  const isUrdu = lang === 'ur';

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showAddForm, setShowAddForm] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);

  // New Document Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Ownership papers');
  const [referenceNo, setReferenceNo] = useState('');
  const [fileName, setFileName] = useState('');
  const [docType, setDocType] = useState('pdf');
  const [fileSize, setFileSize] = useState('1.5 MB');
  const [notes, setNotes] = useState('');
  const [dateAdded, setDateAdded] = useState(new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');

  const loadDocuments = async () => {
    if (!site) return;
    setLoading(true);
    try {
      const docs = await listSiteDocuments(site.id);
      setDocuments(docs);
    } catch (err) {
      console.error('Failed to load site documents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && site) {
      loadDocuments();
      setShowAddForm(false);
      setPreviewDoc(null);
      setError('');
    }
  }, [isOpen, site]);

  if (!isOpen || !site) return null;

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFileName(file.name);
      const isImg = file.type.startsWith('image/');
      setDocType(isImg ? 'image' : 'pdf');
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      setFileSize(`${sizeMb} MB`);
    }
  };

  const handleCreateDocument = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(isUrdu ? 'دستاویز کا عنوان لازمی ہے' : 'Document title is required.');
      return;
    }

    try {
      await createSiteDocument({
        siteId: site.id,
        title: title.trim(),
        category,
        referenceNo: referenceNo.trim(),
        fileName: fileName.trim() || `${title.trim().replace(/\s+/g, '_')}.${docType === 'image' ? 'jpg' : 'pdf'}`,
        docType,
        fileSize,
        dateAdded,
        notes: notes.trim()
      });

      setTitle('');
      setReferenceNo('');
      setFileName('');
      setNotes('');
      setShowAddForm(false);
      setError('');
      
      await loadDocuments();
      if (onDocumentsUpdated) onDocumentsUpdated();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (docId) => {
    if (window.confirm(isUrdu ? 'کیا آپ واقعی اس دستاویز کو خارج کرنا چاہتے ہیں؟' : 'Are you sure you want to delete this document?')) {
      await deleteSiteDocument(docId);
      await loadDocuments();
      if (onDocumentsUpdated) onDocumentsUpdated();
    }
  };

  const filteredDocs = selectedCategory === 'All'
    ? documents
    : documents.filter(d => d.category === selectedCategory);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-xs p-4 no-print animate-in fade-in duration-150">
      <div className="bg-surface rounded-md shadow-2xl border border-[#CBD0D3] w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* MODAL HEADER */}
        <div className="px-6 py-4 bg-[#FAFBF9] border-b border-[#D7D9D3] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded bg-registry-light border border-registry-border text-registry flex items-center justify-center">
              <Folder className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-ink">
                  {isUrdu ? 'سائٹ دستاویزات کا ذخیرہ' : 'Site Documents Repository'}
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-registry/10 text-registry px-2 py-0.5 rounded border border-registry-border">
                  {site.name}
                </span>
              </div>
              <p className="text-xs text-ink-muted mt-0.5">
                {isUrdu 
                  ? 'ملکیت کے کاغذات، اراضی ریکارڈ، بجلی منظوری، اجازت نامے اور معاہدات' 
                  : 'Ownership papers, land records, electricity sanctions, approvals & legal agreements'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-ink-muted hover:text-ink hover:bg-concrete rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* NON-FINANCIAL EXPLANATION BANNER */}
        <div className="px-6 py-2 bg-blue-50/70 border-b border-blue-100 flex items-center justify-between text-[11px] text-blue-900">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>
              <strong>Independent Repository:</strong> Site documents do not represent expenses and do not affect Total Cost, Paid Amount, or Party Khatas.
            </span>
          </div>
          <span className="font-bold text-blue-700">{documents.length} Files</span>
        </div>

        {/* MAIN BODY AREA */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          
          {/* Action Bar: Category Filter Tabs & Add Button */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {DOCUMENT_CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors ${
                    selectedCategory === cat
                      ? 'bg-registry text-white shadow-2xs'
                      : 'bg-concrete/60 text-ink-muted hover:text-ink hover:bg-concrete'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {!showAddForm && currentUser?.role === 'admin' && (
              <button
                onClick={() => setShowAddForm(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-registry text-white rounded font-bold text-xs hover:bg-registry-hover shadow-xs transition-colors shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isUrdu ? '+ نیا دستاویز شامل کریں' : '+ Add Site Document'}</span>
              </button>
            )}
          </div>

          {/* ADD DOCUMENT FORM (Collapsible) */}
          {showAddForm && (
            <form onSubmit={handleCreateDocument} className="p-4 bg-[#FAFBF9] border border-[#CBD0D3] rounded-md space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-[#E0E2DC] pb-2">
                <span className="text-xs font-bold text-ink">
                  {isUrdu ? 'نیا سائٹ دستاویز شامل کریں' : 'Add New Site Document'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="text-xs text-ink-muted hover:text-ink"
                >
                  Cancel
                </button>
              </div>

              {error && (
                <div className="p-2 text-xs bg-red-50 text-baqaya border border-red-200 rounded">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-ink-muted mb-1">
                    Document Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Fard Malkiat or IESCO Sanction Letter"
                    className="w-full px-3 py-1.5 border border-[#CBD0D3] rounded text-xs text-ink bg-surface focus:outline-none focus:border-registry"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-ink-muted mb-1">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-1.5 border border-[#CBD0D3] rounded text-xs text-ink bg-surface"
                  >
                    {DOCUMENT_CATEGORIES.filter(c => c !== 'All').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-ink-muted mb-1">
                    Reference / Sanction No.
                  </label>
                  <input
                    type="text"
                    value={referenceNo}
                    onChange={(e) => setReferenceNo(e.target.value)}
                    placeholder="e.g. REG-REQ-2026/8"
                    className="w-full px-3 py-1.5 border border-[#CBD0D3] rounded text-xs text-ink bg-surface"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-ink-muted mb-1">
                    File Type
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDocType('pdf')}
                      className={`flex-1 py-1.5 text-xs font-semibold rounded border ${
                        docType === 'pdf' ? 'bg-registry text-white border-registry' : 'bg-surface text-ink border-[#CBD0D3]'
                      }`}
                    >
                      PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => setDocType('image')}
                      className={`flex-1 py-1.5 text-xs font-semibold rounded border ${
                        docType === 'image' ? 'bg-registry text-white border-registry' : 'bg-surface text-ink border-[#CBD0D3]'
                      }`}
                    >
                      Image
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-ink-muted mb-1">
                    Date Recorded
                  </label>
                  <input
                    type="date"
                    value={dateAdded}
                    onChange={(e) => setDateAdded(e.target.value)}
                    className="w-full px-3 py-1.5 border border-[#CBD0D3] rounded text-xs text-ink bg-surface"
                  />
                </div>
              </div>

              {/* Upload / Attachment */}
              <div className="bg-surface p-3 rounded border border-[#CBD0D3]">
                <label className="block text-[11px] font-bold text-ink-muted mb-1.5">
                  Attach Document (PDF or Image)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="file"
                    accept="application/pdf,image/*"
                    onChange={handleFileUpload}
                    className="text-xs text-ink file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-concrete file:text-ink hover:file:bg-concrete/80"
                  />
                  
                  {/* Quick sample pickers */}
                  <button
                    type="button"
                    onClick={() => {
                      setFileName(`${title.trim() ? title.trim().replace(/\s+/g, '_') : 'Sanction_Letter'}.pdf`);
                      setDocType('pdf');
                      setFileSize('2.1 MB');
                    }}
                    className="px-2 py-1 text-[11px] bg-concrete text-ink rounded hover:bg-concrete/80 border border-[#CBD0D3]"
                  >
                    Sample PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFileName(`${title.trim() ? title.trim().replace(/\s+/g, '_') : 'Demarcation_Map'}.jpg`);
                      setDocType('image');
                      setFileSize('3.4 MB');
                    }}
                    className="px-2 py-1 text-[11px] bg-concrete text-ink rounded hover:bg-concrete/80 border border-[#CBD0D3]"
                  >
                    Sample Image
                  </button>
                </div>
                {fileName && (
                  <div className="mt-2 text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                    <FileCheck className="w-3.5 h-3.5" />
                    <span>Attached: {fileName} ({fileSize})</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-ink-muted mb-1">
                  Notes / Description
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Original signed document in office safe file #4"
                  className="w-full px-3 py-1.5 border border-[#CBD0D3] rounded text-xs text-ink bg-surface resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 bg-concrete text-ink rounded text-xs font-semibold hover:bg-concrete/80"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-registry text-white rounded text-xs font-bold hover:bg-registry-hover shadow-xs"
                >
                  Save Document
                </button>
              </div>
            </form>
          )}

          {/* DOCUMENTS LIST */}
          {loading ? (
            <div className="py-8 text-center text-xs text-ink-muted">
              Loading site documents...
            </div>
          ) : filteredDocs.length === 0 ? (
            <div className="py-12 text-center border-2 border-dashed border-[#DCDFD9] rounded-md p-6">
              <Folder className="w-8 h-8 text-ink-light mx-auto mb-2 opacity-50" />
              <p className="text-xs font-bold text-ink">No documents found in this category</p>
              <p className="text-[11px] text-ink-muted mt-0.5">
                Click '+ Add Site Document' above to upload ownership deeds, electricity sanctions, or approvals.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {filteredDocs.map(doc => (
                <div
                  key={doc.id}
                  className="p-3.5 bg-surface border border-[#CBD0D3] rounded-md hover:border-registry/40 transition-all shadow-2xs flex flex-wrap items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded flex items-center justify-center shrink-0 ${
                      doc.docType === 'image' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                      {doc.docType === 'image' ? <ImageIcon className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-xs font-bold text-ink">
                          {doc.title}
                        </h4>
                        <span className="text-[10px] font-semibold bg-concrete px-2 py-0.5 rounded text-ink-muted border border-[#DCDFD9]">
                          {doc.category}
                        </span>
                        {doc.referenceNo && (
                          <span className="text-[10px] font-mono font-medium text-ink-light bg-[#FAFBF9] px-1.5 py-0.5 rounded border border-[#E0E2DC]">
                            Ref: {doc.referenceNo}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-ink-muted mt-1">
                        <span className="font-mono text-[10px]">{doc.fileName}</span>
                        <span>•</span>
                        <span>{doc.fileSize || '1.2 MB'}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-ink-light" />
                          {doc.dateAdded}
                        </span>
                      </div>
                      {doc.notes && (
                        <p className="text-xs text-ink-muted mt-1.5 bg-[#FAFBF9] p-2 rounded border border-[#EAECE6] text-[11px]">
                          {doc.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Document Actions */}
                  <div className="flex items-center gap-1.5 shrink-0 self-start">
                    <button
                      onClick={() => setPreviewDoc(doc)}
                      className="px-2.5 py-1 text-xs font-semibold text-registry bg-registry-light border border-registry-border hover:bg-registry/10 rounded flex items-center gap-1 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                    {currentUser?.role === 'admin' && (
                      <button
                        onClick={() => handleDelete(doc.id)}
                        className="p-1 text-ink-light hover:text-baqaya hover:bg-concrete rounded transition-colors"
                        title="Delete document"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* MODAL FOOTER */}
        <div className="px-6 py-3 bg-[#FAFBF9] border-t border-[#D7D9D3] flex items-center justify-between">
          <span className="text-xs text-ink-muted">
            {site.name} • {documents.length} Total Site Documents
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-concrete text-ink rounded font-bold text-xs hover:bg-concrete/80 transition-colors"
          >
            Close
          </button>
        </div>
      </div>

      {/* DOCUMENT PREVIEW MODAL */}
      {previewDoc && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-ink/75 p-4 animate-in fade-in">
          <div className="bg-surface rounded-md shadow-2xl border border-[#CBD0D3] w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E0E2DC] pb-3">
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded ${previewDoc.docType === 'image' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>
                  {previewDoc.docType === 'image' ? <ImageIcon className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-ink">{previewDoc.title}</h3>
                  <span className="text-[11px] text-ink-muted">{previewDoc.category}</span>
                </div>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="text-ink-muted hover:text-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Simulated Document Viewer */}
            <div className="bg-concrete/40 border border-[#DCE0D9] rounded p-8 text-center space-y-3">
              <div className="w-16 h-20 bg-surface border border-[#CBD0D3] shadow-md rounded mx-auto flex flex-col items-center justify-center">
                {previewDoc.docType === 'image' ? (
                  <ImageIcon className="w-8 h-8 text-blue-500" />
                ) : (
                  <FileText className="w-8 h-8 text-red-500" />
                )}
                <span className="text-[9px] font-bold text-ink-light uppercase mt-1">
                  {previewDoc.docType}
                </span>
              </div>
              <div>
                <p className="text-xs font-bold text-ink">{previewDoc.fileName}</p>
                <p className="text-[11px] text-ink-muted">{previewDoc.fileSize} • Uploaded {previewDoc.dateAdded}</p>
                {previewDoc.referenceNo && (
                  <p className="text-[11px] font-mono text-ink-light mt-1">Reference: {previewDoc.referenceNo}</p>
                )}
              </div>
              {previewDoc.notes && (
                <div className="bg-surface p-3 rounded border border-[#E0E2DC] text-xs text-ink-muted text-left">
                  <span className="font-bold text-ink block mb-0.5">Notes:</span>
                  {previewDoc.notes}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setPreviewDoc(null)}
                className="px-4 py-2 bg-concrete text-ink font-semibold rounded text-xs hover:bg-concrete/80"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}