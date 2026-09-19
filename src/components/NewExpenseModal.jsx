import React, { useState, useEffect } from 'react';
import { 
  X, Check, Plus, ChevronDown, ChevronUp, AlertCircle, 
  Printer, Paperclip, FileText, Image as ImageIcon, Trash2, FileCheck 
} from 'lucide-react';
import { translations } from '../i18n/translations';
import { STANDARD_CATEGORIES } from '../data/db';

export default function NewExpenseModal({
  isOpen,
  onClose,
  onSubmit,
  sites = [],
  accounts = [],
  preselectedSiteId = null,
  preselectedCategory = null,
  onOpenNewAccount,
  onOpenVoucher,
  lang = 'en'
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';

  const [siteId, setSiteId] = useState(preselectedSiteId || (sites[0] ? sites[0].id : ''));
  const [category, setCategory] = useState(preselectedCategory || 'Cement');
  const [accountId, setAccountId] = useState(accounts[0] ? accounts[0].id : '');
  const [amount, setAmount] = useState('');
  const [paymentType, setPaymentType] = useState('credit'); // 'cash' | 'credit'
  const [particulars, setParticulars] = useState('');

  // Progressive Disclosure: Optional Details & Attachments
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [billNo, setBillNo] = useState('');
  const [vehicleNo, setVehicleNo] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [attachment, setAttachment] = useState(null); // { name, size, type: 'pdf' | 'image' }
  const [error, setError] = useState('');

  // Post-save prompt state
  const [savedExpenseId, setSavedExpenseId] = useState(null);

  useEffect(() => {
    if (isOpen) {
      if (preselectedSiteId) {
        setSiteId(preselectedSiteId);
      } else if (sites.length > 0 && (!siteId || !sites.some(s => s.id === siteId))) {
        setSiteId(sites[0].id);
      }

      if (preselectedCategory) {
        setCategory(preselectedCategory);
      }

      if (accounts.length > 0 && (!accountId || !accounts.some(a => a.id === accountId))) {
        setAccountId(accounts[0].id);
      }
    }
  }, [isOpen, preselectedSiteId, preselectedCategory, sites, accounts]);

  if (!isOpen) return null;

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const isImg = file.type.startsWith('image/') || /\.(jpe?g|png|webp|gif)$/i.test(file.name);
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      const sizeText = file.size > 1024 * 1024 ? `${sizeMb} MB` : `${Math.round(file.size / 1024)} KB`;
      setAttachment({
        name: file.name,
        size: sizeText,
        type: isImg ? 'image' : 'pdf'
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const targetSiteId = siteId || (sites[0] ? sites[0].id : '');
    const targetAccountId = accountId || (accounts[0] ? accounts[0].id : '');

    if (!targetSiteId) {
      setError(isUrdu ? "سائٹ منتخب کرنا لازمی ہے۔" : "Please select a site.");
      return;
    }
    if (!category) {
      setError(isUrdu ? "کیٹیگری منتخب کرنا لازمی ہے۔" : "Please select an expense category.");
      return;
    }
    if (!targetAccountId) {
      setError(isUrdu ? "پارٹی منتخب کرنا لازمی ہے۔" : "Please select a party/supplier. Create a party first if none exist.");
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setError(isUrdu ? "براہ کرم درست رقم درج کریں۔" : "Please enter a valid amount.");
      return;
    }

    const defaultParticulars = particulars.trim() || `${category} supply`;

    setError('');
    try {
      const created = await onSubmit({
        siteId: targetSiteId,
        accountId: targetAccountId,
        category,
        amount: Number(amount),
        paymentMode: paymentType,
        paymentType,
        particulars: defaultParticulars,
        billNo: billNo.trim(),
        vehicleNo: vehicleNo.trim(),
        quantity: quantity.trim(),
        unit: unit.trim(),
        date,
        document: attachment,
        attachment: attachment,
        notes: notes.trim(),
        remarks: notes.trim()
      });

      if (created && created.id) {
        setSavedExpenseId(created.id);
      } else {
        handleClose();
      }
    } catch (err) {
      setError(err.message || (isUrdu ? "خرچہ محفوظ کرنے میں ناکامی" : "Failed to record expense"));
    }
  };

  const handleClose = () => {
    setAmount('');
    setParticulars('');
    setBillNo('');
    setVehicleNo('');
    setQuantity('');
    setUnit('');
    setNotes('');
    setAttachment(null);
    setShowMoreDetails(false);
    setSavedExpenseId(null);
    setError('');
    onClose();
  };

  // Post-save modal
  if (savedExpenseId) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-xs p-4 no-print">
        <div className="bg-surface rounded-md shadow-xl border border-[#CBD0D3] w-full max-w-sm p-6 text-center animate-in fade-in zoom-in-95">
          <div className="w-12 h-12 rounded-full bg-cleared/15 text-cleared flex items-center justify-center mx-auto mb-3">
            <Check className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-ink mb-1">
            {isUrdu ? "خرچہ کامیابی سے محفوظ ہو گیا!" : "Expense Recorded Successfully!"}
          </h3>
          <p className="text-xs text-ink-muted mb-5">
            {paymentType === 'credit'
              ? (isUrdu ? "سائٹ لاگت میں اضافہ ہو گیا اور پارٹی کے کھاتے میں بقایا درج ہو گیا۔" : "Added to site category ledger and supplier's pending payment.")
              : (isUrdu ? "سائٹ لاگت میں اضافہ ہو گیا اور رقم موقع پر نقد ادا ہو گئی۔" : "Added to site category ledger and recorded as paid immediately.")}
          </p>

          <div className="flex flex-col gap-2">
            <button
              onClick={() => {
                const id = savedExpenseId;
                handleClose();
                if (onOpenVoucher) onOpenVoucher(id);
              }}
              className="w-full py-2.5 bg-registry text-white rounded font-bold text-xs flex items-center justify-center gap-2 hover:bg-registry-hover shadow-xs transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>{isUrdu ? "پرنٹ واؤچر (A5)" : "Print A5 Voucher"}</span>
            </button>
            <button
              onClick={handleClose}
              className="w-full py-2 bg-concrete text-ink rounded font-semibold text-xs hover:bg-concrete/80 transition-colors"
            >
              {isUrdu ? "مکمل کریں (بند کریں)" : "Done"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-xs p-4 overflow-y-auto no-print">
      <div className="bg-surface rounded-md shadow-2xl border border-[#D7D9D3] w-full max-w-lg my-6 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-3.5 bg-registry text-white flex items-center justify-between">
          <div>
            <h2 className={`text-base font-bold tracking-tight ${isUrdu ? 'urdu-font text-lg' : ''}`}>
              {isUrdu ? "نیا خرچہ درج کریں" : "New Expense"}
            </h2>
            <p className="text-[11px] text-white/70">
              {isUrdu ? "سائٹ اور کیٹیگری لیجر میں اندراج" : "Records expense into Site Category Ledger and Party Khata"}
            </p>
          </div>
          <button onClick={handleClose} className="p-1 rounded text-white/70 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {error && (
            <div className="p-2.5 rounded bg-baqaya-bg border border-baqaya-border text-baqaya flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: SITE */}
          <div>
            <label className="block font-bold text-ink mb-1 text-xs">
              1. {t.whichSite} *
            </label>
            <select
              value={siteId}
              onChange={(e) => setSiteId(e.target.value)}
              required
              className="w-full px-3 py-2 bg-surface border border-[#CBD0D3] rounded text-ink focus:outline-none focus:border-registry text-xs font-semibold"
            >
              {sites.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* STEP 2: EXPENSE CATEGORY (WHAT) */}
          <div>
            <label className="block font-bold text-ink mb-1 text-xs">
              2. Expense Category (What was the money spent on?) *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className="w-full px-3 py-2 bg-surface border border-[#CBD0D3] rounded text-ink focus:outline-none focus:border-registry text-xs font-bold"
            >
              {STANDARD_CATEGORIES.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* STEP 3: SUPPLIER / PARTY (WHO) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-ink text-xs">
                3. Supplier / Party (Who did you buy or work from?) *
              </label>
              <button
                type="button"
                onClick={onOpenNewAccount}
                className="text-[11px] font-bold text-registry hover:underline flex items-center gap-0.5"
              >
                <Plus className="w-3 h-3" />
                <span>{t.addNewParty}</span>
              </button>
            </div>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              required
              className="w-full px-3 py-2 bg-surface border border-[#CBD0D3] rounded text-ink focus:outline-none focus:border-registry text-xs font-semibold"
            >
              {accounts.map(a => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.category})
                </option>
              ))}
            </select>
          </div>

          {/* STEP 4: AMOUNT */}
          <div className="bg-[#FAFBF9] p-3 rounded border border-[#E0E2DC]">
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-ink text-xs">
                4. {t.howMuch} *
              </label>
              {amount && Number(amount) > 0 && (
                <span className="text-xs font-bold text-registry tabular-nums">
                  Rs. {Number(amount).toLocaleString('en-PK')}
                </span>
              )}
            </div>
            <div className="relative">
              <span className="absolute left-3 top-2 font-bold text-ink-light text-sm">Rs.</span>
              <input
                type="number"
                min="1"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 500000"
                required
                className="w-full pl-10 pr-3 py-2 bg-surface border border-[#CBD0D3] rounded text-base font-bold text-ink tabular-nums focus:outline-none focus:border-registry"
              />
            </div>
          </div>

          {/* STEP 5: PAYMENT TYPE */}
          <div>
            <label className="block font-bold text-ink mb-1 text-xs">
              5. Payment Type / ادائی کی قسم *
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentType('cash')}
                className={`p-3 rounded border text-left transition-all ${
                  paymentType === 'cash'
                    ? 'bg-cleared-bg text-cleared border-cleared ring-2 ring-cleared/20'
                    : 'bg-surface text-ink-muted border-[#CBD0D3] hover:bg-concrete'
                }`}
              >
                <div className="font-bold text-xs flex items-center gap-1.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${paymentType === 'cash' ? 'bg-cleared' : 'bg-[#CBD0D3]'}`}></span>
                  {t.cashPaid}
                </div>
                <div className="text-[10px] opacity-80 mt-0.5">
                  {t.cashPaidSub}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentType('credit')}
                className={`p-3 rounded border text-left transition-all ${
                  paymentType === 'credit'
                    ? 'bg-baqaya-bg text-baqaya border-baqaya ring-2 ring-baqaya/20'
                    : 'bg-surface text-ink-muted border-[#CBD0D3] hover:bg-concrete'
                }`}
              >
                <div className="font-bold text-xs flex items-center gap-1.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${paymentType === 'credit' ? 'bg-baqaya' : 'bg-[#CBD0D3]'}`}></span>
                  {t.creditUdhaar}
                </div>
                <div className="text-[10px] opacity-80 mt-0.5">
                  {t.creditUdhaarSub}
                </div>
              </button>
            </div>
          </div>

          {/* Description / Particulars */}
          <div>
            <label className="block text-[11px] font-bold text-ink-muted mb-0.5">
              Particulars (Optional Note)
            </label>
            <input
              type="text"
              value={particulars}
              onChange={(e) => setParticulars(e.target.value)}
              placeholder="e.g. 500 bags Bestway OPC for boundary wall"
              className="w-full px-3 py-1.5 border border-[#CBD0D3] rounded text-xs text-ink"
            />
          </div>

          {/* PROGRESSIVE DISCLOSURE: OPTIONAL DETAILS & DOCUMENT ATTACHMENT */}
          <div className="border border-[#E4E6E0] rounded overflow-hidden">
            <button
              type="button"
              onClick={() => setShowMoreDetails(!showMoreDetails)}
              className="w-full px-3 py-2 bg-concrete/60 flex items-center justify-between text-ink-muted hover:text-ink font-semibold text-xs"
            >
              <div className="flex items-center gap-1.5">
                <Paperclip className="w-3.5 h-3.5 text-ink-light" />
                <span>Notes, Bills & Supporting Attachment (Image / PDF)</span>
              </div>
              {showMoreDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showMoreDetails && (
              <div className="p-3 bg-surface space-y-2.5 border-t border-[#E4E6E0]">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-ink-muted mb-0.5">{t.billNo}</label>
                    <input
                      type="text"
                      value={billNo}
                      onChange={(e) => setBillNo(e.target.value)}
                      placeholder="e.g. AMD-991"
                      className="w-full px-2.5 py-1.5 border border-[#CBD0D3] rounded text-xs text-ink"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-ink-muted mb-0.5">{t.vehicleNo}</label>
                    <input
                      type="text"
                      value={vehicleNo}
                      onChange={(e) => setVehicleNo(e.target.value)}
                      placeholder="e.g. TK-482"
                      className="w-full px-2.5 py-1.5 border border-[#CBD0D3] rounded text-xs text-ink"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] text-ink-muted mb-0.5">{t.quantity}</label>
                    <input
                      type="text"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="e.g. 500"
                      className="w-full px-2 py-1.5 border border-[#CBD0D3] rounded text-xs text-ink"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-ink-muted mb-0.5">{t.unit}</label>
                    <input
                      type="text"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      placeholder="e.g. Bags, Tons"
                      className="w-full px-2 py-1.5 border border-[#CBD0D3] rounded text-xs text-ink"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-ink-muted mb-0.5">{t.date}</label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-2 py-1.5 border border-[#CBD0D3] rounded text-xs text-ink"
                    />
                  </div>
                </div>

                {/* NOTES FIELD */}
                <div>
                  <label className="block text-[11px] font-bold text-ink-muted mb-0.5">
                    Notes / Remarks
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Delivered 500 bags to block 4, verified at site gate by Munshi."
                    className="w-full px-2.5 py-1.5 border border-[#CBD0D3] rounded text-xs text-ink bg-surface resize-none"
                  />
                </div>

                {/* ATTACHMENT FIELD: SUPPORTING IMAGE & PDF */}
                <div className="bg-[#FAFBF9] p-3 rounded border border-[#E0E2DC]">
                  <label className="block text-[11px] font-bold text-ink-muted mb-1 flex items-center gap-1">
                    <Paperclip className="w-3 h-3 text-registry" />
                    <span>Expense Attachment (Invoice, Delivery Challan, Receipt)</span>
                  </label>
                  <p className="text-[10px] text-ink-muted mb-2">
                    Supports <strong>PDF</strong> documents and <strong>Image</strong> scans (JPG/PNG).
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="file"
                      accept="application/pdf,image/*"
                      onChange={handleFileUpload}
                      className="text-xs text-ink file:mr-2.5 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-concrete file:text-ink hover:file:bg-concrete/80"
                    />

                    {/* Quick sample attachments for testing */}
                    <button
                      type="button"
                      onClick={() => setAttachment({ name: `Invoice_Scan_${billNo || '991'}.pdf`, size: '340 KB', type: 'pdf' })}
                      className="px-2 py-1 text-[11px] bg-concrete text-ink rounded hover:bg-concrete/80 border border-[#CBD0D3]"
                    >
                      Sample PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttachment({ name: `Delivery_Slip_${billNo || 'TK482'}.jpg`, size: '1.2 MB', type: 'image' })}
                      className="px-2 py-1 text-[11px] bg-concrete text-ink rounded hover:bg-concrete/80 border border-[#CBD0D3]"
                    >
                      Sample Image
                    </button>
                  </div>

                  {attachment && (
                    <div className="mt-2.5 p-2 bg-surface rounded border border-[#CBD0D3] flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {attachment.type === 'image' ? (
                          <ImageIcon className="w-4 h-4 text-blue-600" />
                        ) : (
                          <FileText className="w-4 h-4 text-red-600" />
                        )}
                        <span className="text-xs font-semibold text-ink font-mono">
                          {attachment.name}
                        </span>
                        <span className="text-[10px] text-ink-muted">
                          ({attachment.size})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAttachment(null)}
                        className="text-ink-light hover:text-baqaya p-1"
                        title="Remove attachment"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#E8EAE4]">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 border border-[#CBD0D3] text-ink rounded font-semibold hover:bg-concrete transition-colors text-xs"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-registry text-white rounded font-bold hover:bg-registry-hover shadow-xs transition-colors flex items-center gap-1.5 text-xs"
            >
              <Check className="w-4 h-4" />
              <span>{t.saveExpense}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
