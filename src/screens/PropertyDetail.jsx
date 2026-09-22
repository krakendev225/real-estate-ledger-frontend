import React, { useState, useEffect } from 'react';
import { ArrowLeft, Building, MapPin, DollarSign, FileText, Plus, ExternalLink, Download } from 'lucide-react';
import { getProperty, listDocuments, getDocumentViewUrl, getDocumentDownloadUrl } from '../data/db';

export default function PropertyDetail({
  propertyId,
  onBack,
  onOpenUploadDocument,
  lang = 'en'
}) {
  const isUrdu = lang === 'ur';

  const [property, setProperty] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPropertyData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [propData, docsData] = await Promise.all([
        getProperty(propertyId),
        listDocuments({ propertyId })
      ]);
      setProperty(propData);
      setDocuments(docsData || []);
    } catch (err) {
      setError(err.message || 'Failed to load property detail');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (propertyId) {
      fetchPropertyData();
    }
  }, [propertyId]);

  if (loading && !property) {
    return (
      <div className="p-8 text-center text-ink-muted bg-surface rounded-erp border border-erp-border text-xs">
        Loading property detail...
      </div>
    );
  }

  if (!property) {
    return (
      <div className="space-y-4">
        <button onClick={onBack} className="flex items-center gap-1 text-xs text-ink-muted hover:text-ink">
          <ArrowLeft className="w-4 h-4" /> Back to Properties
        </button>
        <div className="p-8 text-center text-ink-muted bg-surface rounded-erp border border-erp-border text-xs">
          Property not found.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-erp-border pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-concrete rounded-md transition-colors text-ink-muted hover:text-ink"
            title="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-workspace border border-erp-border text-ink-muted">
                {property.code}
              </span>
              <h1 className="text-xl sm:text-2xl font-bold text-ink">
                {property.title}
              </h1>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                property.status === 'active' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-200' : 'bg-gray-500/10 text-gray-500 border border-gray-200'
              }`}>
                {property.status}
              </span>
            </div>
            <p className="text-xs text-ink-muted mt-0.5">
              Type: <strong>{property.propertyType}</strong> {property.siteName ? `• Site: ${property.siteName}` : ''}
            </p>
          </div>
        </div>

        <button
          onClick={() => onOpenUploadDocument && onOpenUploadDocument({ propertyId: property.id })}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-registry text-white rounded-md font-bold text-xs hover:bg-registry-hover transition-colors shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Upload Property Document</span>
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
          {error}
        </div>
      )}

      {/* Property Information Card */}
      <div className="bg-surface rounded-erp border border-erp-border p-6 shadow-erp space-y-4">
        <h2 className="text-sm font-bold text-ink border-b border-erp-border pb-2">Property Asset Specifications</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-[10px] font-bold text-ink-muted uppercase block">Estimated Value</span>
            <span className="text-base font-bold text-ink">
              {property.totalValue ? `Rs. ${Number(property.totalValue).toLocaleString()}` : 'Not Specified'}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-ink-muted uppercase block">Location / Address</span>
            <span className="text-sm font-semibold text-ink">{property.location || 'Not Specified'}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-ink-muted uppercase block">Associated Site</span>
            <span className="text-sm font-semibold text-ink">{property.siteName || 'Independent Asset'}</span>
          </div>
        </div>
        {property.description && (
          <div className="pt-2 border-t border-erp-border text-xs text-ink-muted">
            <span className="font-bold text-ink block mb-0.5">Description & Notes:</span>
            <p>{property.description}</p>
          </div>
        )}
      </div>

      {/* Linked Documents */}
      <div className="bg-surface rounded-erp border border-erp-border p-6 shadow-erp space-y-4">
        <div className="flex items-center justify-between border-b border-erp-border pb-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-registry" />
            <h2 className="text-sm font-bold text-ink">Property Documents Repository ({documents.length})</h2>
          </div>
        </div>

        {documents.length === 0 ? (
          <div className="p-6 text-center text-ink-muted italic text-xs">
            No document files uploaded for this property yet.
          </div>
        ) : (
          <div className="divide-y divide-erp-border">
            {documents.map((doc) => (
              <div key={doc.id} className="py-3 flex items-center justify-between text-xs gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-ink text-sm">{doc.title}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-workspace border border-erp-border text-ink-muted uppercase">
                      {doc.docType}
                    </span>
                  </div>
                  <p className="text-[11px] text-ink-muted mt-0.5">
                    File: {doc.fileName} • Uploaded: {doc.uploadedAt ? doc.uploadedAt.split('T')[0] : 'Recent'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={getDocumentViewUrl(doc.id)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 px-2.5 py-1 bg-workspace hover:bg-concrete border border-erp-border text-ink rounded text-xs font-semibold transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> View
                  </a>
                  <a
                    href={getDocumentDownloadUrl(doc.id)}
                    download
                    className="flex items-center gap-1 px-2.5 py-1 bg-registry text-white rounded text-xs font-bold hover:bg-registry-hover transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
