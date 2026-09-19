import React, { useState, useEffect } from 'react';
import { X, Check, Landmark, Banknote, FileCheck, AlertCircle, Building2 } from 'lucide-react';
import { translations } from '../i18n/translations';

export default function RecordPaymentModal({
  isOpen,
  onClose,
  onSubmit,
  accounts = [],
  sites = [],
  preselectedAccountId = null,
  preselectedSiteId = null,
  lang = 'en'
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';

  const [accountId, setAccountId] = useState(preselectedAccountId || (accounts[0] ? accounts[0].id : ''));
  const [siteId, setSiteId] = useState(preselectedSiteId || '');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('bank'); // 'cash' | 'bank' | 'cheque'
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [referenceNo, setReferenceNo] = useState('');
  const [error, setError] = useState('');

  // Confirmation state
  const [confirmationData, setConfirmationData] = useState(null);

  useEffect(() => {
    if (preselectedAccountId) {
      setAccountId(preselectedAccountId);
    } else if (accounts.length > 0 && !accountId) {
      setAccountId(accounts[0].id);
    }
  }, [preselectedAccountId, accounts]);

  useEffect(() => {
    if (preselectedSiteId) {
      setSiteId(preselectedSiteId);
    }
  }, [preselectedSiteId]);

  if (!isOpen) return null;

  const selectedAccount = accounts.find(a => a.id === accountId);
  const currentBaqaya = selectedAccount ? Number(selectedAccount.currentBaqaya || 0) : 0;
  const numericAmount = Number(amount) || 0;
  const remainingBaqaya = currentBaqaya - numericAmount;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!accountId) {
      setError(isUrdu ? "پارٹی منتخب کرنا لازمی ہے۔" : "Please select a party.");
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setError(isUrdu ? "درست رقم درج کریں۔" : "Please enter a valid amount.");
      return;
    }

    setError('');
    try {
      await onSubmit({
        accountId,
        siteId: siteId || null,
        amount: numericAmount,
        paymentMethod,
        referenceNo: referenceNo.trim(),
        date,
        remarks: referenceNo.trim() ? `Ref: ${referenceNo.trim()}` : "Party payment settlement"
      });

      // Show clear confirmation
      setConfirmationData({
        partyName: selectedAccount.name,
        amountPaid: numericAmount,
        remainingBaqaya: remainingBaqaya
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleClose = () => {
    setAmount('');
    setReferenceNo('');
    setConfirmationData(null);
    setError('');
    onClose();
  };

  // Confirmation view
  if (confirmationData) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-xs p-4 no-print">
        <div className="bg-surface rounded-md shadow-xl border border-[#CBD0D3] w-full max-w-sm p-6 text-center animate-in fade-in zoom-in-95">
          <div className="w-12 h-12 rounded-full bg-cleared/15 text-cleared flex items-center justify-center mx-auto mb-3">
            <Check className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-ink mb-1">
            {isUrdu ? "ادائیگی کامیابی سے درج ہو گئی!" : "Payment Recorded!"}
          </h3>
          <p className="text-xs font-semibold text-ink-muted mb-4">
            {confirmationData.partyName}
          </p>

          <div className="bg-concrete/60 p-3 rounded border border-[#DCDED8] space-y-2 mb-5 text-xs text-left">
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">{isUrdu ? "ادا شدہ رقم:" : "Paid Amount:"}</span>
              <span className="font-bold text-cleared tabular-nums text-sm">
                Rs. {Number(confirmationData.amountPaid).toLocaleString('en-PK')}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[#E0E2DC] pt-1.5">
              <span className="text-ink-muted">{isUrdu ? "باقی بقایا:" : "Remaining Baqaya:"}</span>
              <span className="font-black text-baqaya tabular-nums text-sm">
                Rs. {Number(confirmationData.remainingBaqaya).toLocaleString('en-PK')}
              </span>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="w-full py-2 bg-registry text-white rounded font-bold text-xs hover:bg-registry-hover shadow-xs transition-colors"
          >
            {isUrdu ? "مکمل کریں (بند کریں)" : "Done"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-xs p-4 no-print">
      <div className="bg-surface rounded-md shadow-2xl border border-[#CBD0D3] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-3.5 bg-cleared text-white flex items-center justify-between">
          <div>
            <h2 className={`text-base font-bold tracking-tight ${isUrdu ? 'urdu-font text-lg' : ''}`}>
              {t.recordPayment}
            </h2>
            <p className="text-[11px] text-white/80">
              {isUrdu ? "پارٹی کو رقم کی ادائیگی کا اندراج" : "Settles liability on party's Khata"}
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

          {/* Party Selector */}
          <div>
            <label className="block font-bold text-ink mb-1 text-xs">
              {isUrdu ? "کس پارٹی کو ادائیگی کی؟" : "Party / Supplier"} *
            </label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              required
              className="w-full px-3 py-2 bg-surface border border-[#CBD0D3] rounded text-ink focus:outline-none focus:border-registry text-xs font-semibold"
            >
              {accounts.map(a => (
                <option key={a.id} value={a.id}>
                  {a.name} (Baqaya: Rs. {Number(a.currentBaqaya).toLocaleString('en-PK')})
                </option>
              ))}
            </select>
          </div>

          {/* Current Baqaya Live Display */}
          {selectedAccount && (
            <div className="bg-concrete/60 p-3 rounded border border-[#DCE0D9] flex items-center justify-between">
              <span className="font-bold text-ink-muted text-xs">
                {isUrdu ? "موجودہ واجب الادا بقایا:" : "Current Baqaya:"}
              </span>
              <span className="text-base font-black text-baqaya tabular-nums">
                Rs. {Number(currentBaqaya).toLocaleString('en-PK')}
              </span>
            </div>
          )}

          {/* Optional Site association */}
          <div>
            <label className="block text-[11px] font-bold text-ink-muted mb-1">
              Associated Site (Optional)
            </label>
            <select
              value={siteId}
              onChange={(e) => setSiteId(e.target.value)}
              className="w-full px-3 py-1.5 bg-surface border border-[#CBD0D3] rounded text-xs text-ink"
            >
              <option value="">— Across all sites / General Khata payment —</option>
              {sites.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          {/* Payment Amount */}
          <div className="bg-[#FAFBF9] p-3 rounded border border-[#E0E2DC]">
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-ink text-xs">
                {t.paymentAmount} *
              </label>
              {numericAmount > 0 && (
                <span className="text-xs font-bold text-cleared tabular-nums">
                  Rs. {Number(numericAmount).toLocaleString('en-PK')}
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
                placeholder="e.g. 200000"
                required
                className="w-full pl-10 pr-3 py-2 bg-surface border border-[#CBD0D3] rounded text-base font-bold text-ink tabular-nums focus:outline-none focus:border-cleared"
              />
            </div>
          </div>

          {/* Payment Method: Cash, Bank, Cheque */}
          <div>
            <label className="block font-bold text-ink mb-1.5 text-xs">
              {t.paymentMethod}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'cash', label: t.cash, icon: Banknote },
                { id: 'bank', label: t.bank, icon: Landmark },
                { id: 'cheque', label: t.cheque, icon: FileCheck },
              ].map(m => {
                const Icon = m.icon;
                const isSel = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`py-2 px-2 rounded border font-semibold text-xs flex items-center justify-center gap-1.5 transition-all ${
                      isSel
                        ? 'bg-cleared text-white border-cleared shadow-xs'
                        : 'bg-surface text-ink-muted border-[#CBD0D3] hover:bg-concrete'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Reference */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-ink-muted mb-0.5">
                {t.date}
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-2.5 py-1.5 bg-surface border border-[#CBD0D3] rounded text-xs text-ink"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-ink-muted mb-0.5">
                {isUrdu ? "چیک / رسید نمبر" : "Ref / Cheque #"}
              </label>
              <input
                type="text"
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                placeholder="e.g. CHQ-88120"
                className="w-full px-2.5 py-1.5 bg-surface border border-[#CBD0D3] rounded text-xs text-ink"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#E8EAE4]">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 border border-[#CBD0D3] text-ink rounded font-semibold hover:bg-concrete text-xs"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-cleared text-white rounded font-bold hover:bg-emerald-700 shadow-xs flex items-center gap-1.5 text-xs transition-colors"
            >
              <Check className="w-4 h-4" />
              <span>{t.savePayment}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
