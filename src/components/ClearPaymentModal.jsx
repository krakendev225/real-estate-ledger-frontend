import React, { useState, useEffect } from 'react';
import { X, Check, Banknote, Landmark, FileCheck, AlertCircle } from 'lucide-react';
import { translations } from '../i18n/translations';

export default function ClearPaymentModal({
  isOpen,
  onClose,
  onSubmit,
  expense,
  lang = 'en'
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';

  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash'); // 'cash' | 'bank' | 'cheque'
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [referenceNo, setReferenceNo] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && expense) {
      const pending = expense.rowPending ?? Math.max(0, (Number(expense.amount) || 0) - (expense.rowPaid || 0));
      setPaymentAmount(pending > 0 ? String(pending) : '');
      setPaymentMethod('cash');
      setDate(new Date().toISOString().split('T')[0]);
      setReferenceNo('');
      setNotes('');
      setError('');
    }
  }, [isOpen, expense]);

  if (!isOpen || !expense) return null;

  const totalAmount = Number(expense.amount) || 0;
  const alreadyPaid = Number(expense.rowPaid) || 0;
  const pendingAmount = Math.max(0, totalAmount - alreadyPaid);
  const partyName = expense.party || expense.accountName || 'Vendor';

  const handleSubmit = async (e) => {
    e.preventDefault();

    const numAmt = Number(paymentAmount);
    if (isNaN(numAmt) || numAmt <= 0) {
      setError(isUrdu ? "ادائیگی کی رقم 0 سے زیادہ ہونی چاہیے۔" : "Payment amount must be greater than zero.");
      return;
    }
    if (numAmt > pendingAmount + 0.01) {
      setError(isUrdu 
        ? `ادائیگی کی رقم باقی رقم (Rs. ${pendingAmount.toLocaleString('en-PK')}) سے زیادہ نہیں ہو سکتی۔` 
        : `Payment amount cannot exceed the remaining pending amount (Rs. ${pendingAmount.toLocaleString('en-PK')}).`);
      return;
    }

    setError('');
    try {
      await onSubmit({
        expenseId: expense.id,
        siteId: expense.siteId,
        amount: numAmt,
        paymentMethod,
        date,
        referenceNo: referenceNo.trim(),
        remarks: notes.trim() || `Clearance payment for ${expense.category} expense (${partyName})`
      });
      handleClose();
    } catch (err) {
      setError(err.message || "Failed to clear payment.");
    }
  };

  const handleClose = () => {
    setPaymentAmount('');
    setReferenceNo('');
    setNotes('');
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-xs p-4 no-print">
      <div className="bg-surface rounded-md shadow-2xl border border-[#CBD0D3] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-3.5 bg-cleared text-white flex items-center justify-between">
          <div>
            <h2 className={`text-base font-bold tracking-tight ${isUrdu ? 'urdu-font text-lg' : ''}`}>
              {isUrdu ? "اخراجات کی ادائیگی کلیئر کریں" : "Clear Expense Payment"}
            </h2>
            <p className="text-[11px] text-white/80">
              {isUrdu ? "براہِ راست اس خرچے کے خلاف ادائیگی درج کریں" : "Direct payment clearance for this Site expense"}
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

          {/* EXPENSE SUMMARY CARD */}
          <div className="bg-concrete/60 p-3.5 rounded border border-[#DCDED8] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-ink truncate max-w-[200px]">{expense.particulars || expense.category}</span>
              <span className="text-[10px] font-bold text-registry uppercase bg-registry-light px-2 py-0.5 rounded border border-registry-border">
                {expense.category}
              </span>
            </div>

            <div className="text-xs text-ink-muted flex items-center justify-between">
              <span>Party / Vendor:</span>
              <span className="font-bold text-ink">{partyName}</span>
            </div>

            <div className="pt-2 border-t border-[#D0D3CB] grid grid-cols-3 gap-2 text-center">
              <div>
                <span className="text-[10px] uppercase text-ink-light block">Expense Total</span>
                <span className="font-bold text-ink tabular-nums text-xs">Rs. {totalAmount.toLocaleString('en-PK')}</span>
              </div>
              <div className="border-l border-[#D0D3CB]">
                <span className="text-[10px] uppercase text-cleared block">Already Paid</span>
                <span className="font-bold text-cleared tabular-nums text-xs">Rs. {alreadyPaid.toLocaleString('en-PK')}</span>
              </div>
              <div className="border-l border-[#D0D3CB]">
                <span className="text-[10px] uppercase text-baqaya block">Pending</span>
                <span className="font-bold text-baqaya tabular-nums text-xs">Rs. {pendingAmount.toLocaleString('en-PK')}</span>
              </div>
            </div>
          </div>

          {/* PAYMENT AMOUNT INPUT */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-ink text-xs">
                Payment Amount (Rs.) *
              </label>
              <button
                type="button"
                onClick={() => setPaymentAmount(String(pendingAmount))}
                className="text-[11px] font-bold text-cleared hover:underline"
              >
                Pay Full Pending (Rs. {pendingAmount.toLocaleString('en-PK')})
              </button>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-2 font-bold text-ink-light text-sm">Rs.</span>
              <input
                type="number"
                min="1"
                max={pendingAmount}
                step="any"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder={`Max: ${pendingAmount}`}
                required
                className="w-full pl-10 pr-3 py-2 bg-surface border border-[#CBD0D3] rounded text-base font-bold text-ink tabular-nums focus:outline-none focus:border-cleared"
              />
            </div>
          </div>

          {/* PAYMENT METHOD */}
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

          {/* DATE & REFERENCE */}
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
                Ref / Cheque #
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

          {/* NOTES */}
          <div>
            <label className="block text-[11px] font-bold text-ink-muted mb-0.5">
              Notes / Remarks
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Paid via online bank transfer"
              className="w-full px-2.5 py-1.5 bg-surface border border-[#CBD0D3] rounded text-xs text-ink"
            />
          </div>

          {/* ACTIONS */}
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
              disabled={!paymentAmount || Number(paymentAmount) <= 0 || Number(paymentAmount) > pendingAmount + 0.01}
              className="px-5 py-2 bg-cleared text-white rounded font-bold hover:bg-emerald-700 shadow-xs flex items-center gap-1.5 text-xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Check className="w-4 h-4" />
              <span>{isUrdu ? "ادائیگی محفوظ کریں" : "Clear Payment"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
