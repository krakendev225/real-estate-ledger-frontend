import React, { useRef, useState } from 'react';
import { Paperclip, Upload, X, FileText, Image as ImageIcon, AlertCircle } from 'lucide-react';

export default function DocumentAttachmentField({
  files = [],
  onChange,
  maxSizeMb = 25,
  label = "Supporting Documents / Bills",
  description = "Attach invoices, receipts, screenshots, photographs, or PDFs (PDF, JPG, JPEG, PNG)"
}) {
  const fileInputRef = useRef(null);
  const [error, setError] = useState(null);

  const allowedMimeTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];

  const handleFileSelect = (e) => {
    setError(null);
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    const validFiles = [];
    for (const file of selectedFiles) {
      if (!allowedMimeTypes.includes(file.type.toLowerCase())) {
        setError(`Invalid file format: ${file.name}. Only PDF, JPG, JPEG, and PNG are allowed.`);
        return;
      }
      if (file.size > maxSizeMb * 1024 * 1024) {
        setError(`File size exceeds ${maxSizeMb} MB limit: ${file.name}`);
        return;
      }
      validFiles.push(file);
    }

    if (onChange) {
      onChange([...files, ...validFiles]);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveFile = (index) => {
    const updated = files.filter((_, i) => i !== index);
    if (onChange) onChange(updated);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-ink">
          {label}
        </label>
        <span className="text-[11px] text-ink-muted">PDF, JPG, PNG (Max {maxSizeMb} MB)</span>
      </div>

      <p className="text-[11px] text-ink-muted">{description}</p>

      {error && (
        <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-[11px] rounded flex items-center gap-1.5 font-medium">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* File Upload Box */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-erp-border hover:border-registry bg-workspace/50 p-3.5 rounded-md text-center cursor-pointer transition-colors group flex flex-col items-center gap-1.5"
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png,image/jpeg,image/png,application/pdf"
          onChange={handleFileSelect}
          className="hidden"
        />
        <div className="p-2 bg-registry/10 text-registry rounded-full group-hover:bg-registry group-hover:text-white transition-colors">
          <Upload className="w-4 h-4" />
        </div>
        <span className="text-xs font-bold text-ink group-hover:text-registry transition-colors">
          + Add Bill / Supporting Document
        </span>
      </div>

      {/* Selected File List */}
      {files.length > 0 && (
        <div className="space-y-1.5 pt-1">
          {files.map((file, idx) => {
            const isPdf = file.type === 'application/pdf' || file.name.endsWith('.pdf');
            const sizeMb = (file.size / (1024 * 1024)).toFixed(2);

            return (
              <div key={idx} className="flex items-center justify-between p-2 bg-surface border border-erp-border rounded text-xs">
                <div className="flex items-center gap-2 overflow-hidden">
                  {isPdf ? (
                    <FileText className="w-4 h-4 text-red-600 shrink-0" />
                  ) : (
                    <ImageIcon className="w-4 h-4 text-blue-600 shrink-0" />
                  )}
                  <span className="font-semibold text-ink truncate">{file.name}</span>
                  <span className="text-[10px] text-ink-muted shrink-0 font-mono">({sizeMb} MB)</span>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveFile(idx);
                  }}
                  className="p-1 text-ink-muted hover:text-red-600 hover:bg-concrete rounded transition-colors"
                  title="Remove file"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
