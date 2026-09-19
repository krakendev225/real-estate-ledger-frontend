import React, { useState } from 'react';
import { X, Check, Building2 } from 'lucide-react';
import { translations } from '../i18n/translations';

export default function NewSiteModal({ isOpen, onClose, onSubmit, lang = 'en' }) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';

  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [area, setArea] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSubmit({
      name: name.trim(),
      code: name.trim().slice(0, 3).toUpperCase(),
      location: location.trim(),
      area: area.trim(),
      startDate: new Date().toISOString().split('T')[0],
      status: 'active'
    });

    setName('');
    setLocation('');
    setArea('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-xs p-4 no-print">
      <div className="bg-surface rounded-md shadow-xl border border-[#CBD0D3] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-5 py-3.5 bg-registry text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-white/80" />
            <h2 className={`text-base font-bold ${isUrdu ? 'urdu-font text-lg' : ''}`}>
              {t.addSite}
            </h2>
          </div>
          <button onClick={onClose} className="p-1 rounded text-white/70 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          <div>
            <label className="block font-bold text-ink mb-1 text-xs">
              {isUrdu ? "سائٹ / زمین کا نام" : "Site Name"} *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Gulberg Greens — Sector B"
              required
              className="w-full px-3 py-2 bg-surface border border-[#CBD0D3] rounded text-ink focus:outline-none focus:border-registry text-xs"
            />
          </div>

          <div>
            <label className="block font-bold text-ink mb-1 text-xs">
              {isUrdu ? "مقام / پتہ" : "Location"}
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Islamabad Highway"
              className="w-full px-3 py-2 bg-surface border border-[#CBD0D3] rounded text-ink focus:outline-none focus:border-registry text-xs"
            />
          </div>

          <div>
            <label className="block font-bold text-ink mb-1 text-xs">
              {isUrdu ? "رقبہ / سائز" : "Total Area / Land Size"}
            </label>
            <input
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="e.g. 45 Kanals, 10 Acres"
              className="w-full px-3 py-2 bg-surface border border-[#CBD0D3] rounded text-ink focus:outline-none focus:border-registry text-xs"
            />
          </div>

          <div className="pt-3 border-t border-[#E8EAE4] flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 border border-[#CBD0D3] rounded text-ink font-semibold hover:bg-concrete text-xs"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-registry text-white rounded font-bold hover:bg-registry-hover flex items-center gap-1 text-xs"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isUrdu ? "سائٹ شامل کریں" : "Save Site"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
