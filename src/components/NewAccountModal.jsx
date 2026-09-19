import React, { useState } from 'react';
import { X, Check, UserPlus } from 'lucide-react';
import { translations } from '../i18n/translations';

const CATEGORIES = [
  "Materials",
  "Labour",
  "Machinery",
  "Transport",
  "Site Expenses",
  "Professional / Legal",
  "Land Acquisition"
];

export default function NewAccountModal({ isOpen, onClose, onSubmit, lang = 'en' }) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Materials');
  const [phone, setPhone] = useState('');
  const [person, setPerson] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSubmit({
      name: name.trim(),
      category,
      phone: phone.trim(),
      person: person.trim(),
      openingBalance: 0
    });

    setName('');
    setPhone('');
    setPerson('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-xs p-4 no-print">
      <div className="bg-surface rounded-md shadow-xl border border-[#CBD0D3] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-5 py-3.5 bg-registry text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-white/80" />
            <h2 className={`text-base font-bold ${isUrdu ? 'urdu-font text-lg' : ''}`}>
              {isUrdu ? "نئی پارٹی / کھاتہ شامل کریں" : "Add New Party / Khata"}
            </h2>
          </div>
          <button onClick={onClose} className="p-1 rounded text-white/70 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          <div>
            <label className="block font-bold text-ink mb-1">
              {isUrdu ? "پارٹی یا دکان کا نام" : "Party / Business Name"} *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Al-Qaim Steel, Ustad Tariq Electric"
              required
              className="w-full px-3 py-2 bg-surface border border-[#CBD0D3] rounded text-ink focus:outline-none focus:border-registry text-xs"
            />
          </div>

          <div>
            <label className="block font-bold text-ink mb-1">
              {isUrdu ? "کام کی قسم / کیٹیگری" : "Category / Work Type"} *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 bg-surface border border-[#CBD0D3] rounded text-ink focus:outline-none focus:border-registry text-xs"
            >
              {CATEGORIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-ink-muted mb-1">
                {isUrdu ? "رابطہ شخص" : "Contact Person"}
              </label>
              <input
                type="text"
                value={person}
                onChange={(e) => setPerson(e.target.value)}
                placeholder="e.g. Malik Asif"
                className="w-full px-3 py-1.5 bg-surface border border-[#CBD0D3] rounded text-ink focus:outline-none text-xs"
              />
            </div>

            <div>
              <label className="block font-medium text-ink-muted mb-1">
                {isUrdu ? "فون نمبر" : "Phone Number"}
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 0300-1234567"
                className="w-full px-3 py-1.5 bg-surface border border-[#CBD0D3] rounded text-ink focus:outline-none text-xs"
              />
            </div>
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
              <span>{isUrdu ? "کھاتہ کھولیں" : "Save Party"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
