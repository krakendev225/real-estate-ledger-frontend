import React, { useState, useEffect } from 'react';
import { X, Check, Landmark, Banknote, FileCheck, AlertCircle, Building2, CheckSquare, Square, ListChecks } from 'lucide-react';
import { translations } from '../i18n/translations';
import { getSupplierOutstandingBills } from '../data/db';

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
  const [paymentMethod, setPaymentMethod] = useState('bank'); // 'cash' | 'bank' | 'cheque'
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [referenceNo, setReferenceNo] = useState('');
  const [error, setError] = useState('');

  // Outstanding bills state
  const [outstandingBills, setOutstandingBills] = useState([]);
  const [loadingBills, setLoadingBills] = useState(false);
  const [selectedBillIds, setSelectedBillIds] = useState([]);
  
  // Single-bill partial payment state
  const [isPartial, setIsPartial] = useState(false);
  const [customPartialAmount, setCustomPartialAmount] = useState('');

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

  // Load outstanding bills when selected supplier changes or modal opens
  useEffect(() => {
    if (!isOpen || !accountId) return;

    let isSubscribed = true;
    async function loadBills() {
      setLoadingBills(true);
      setError('');
      try {
        const bills = await getSupplierOutstandingBills(accountId);
        if (isSubscribed) {
          setOutstandingBills(bills);
          // Default: select oldest bill if available
          if (bills.length > 0) {
            setSelectedBillIds([bills[0].expenseId]);
          } else {
            setSelectedBillIds([]);
          }
          setIsPartial(false);
          setCustomPartialAmount('');
        }
      } catch (err) {
        if (isSubscribed) {
          console.error("Failed to load outstanding bills:", err);
        }
      } finally {
        if (isSubscribed) setLoadingBills(false);
      }
    }

    loadBills();
    return () => { isSubscribed = false; };
  }, [isOpen, accountId]);

  if (!isOpen) return null;

  const selectedAccount = accounts.find(a => a.id === accountId);
  const selectedBills = outstandingBills.filter(b => selectedBillIds.includes(b.expenseId));

  // Compute calculated payment amount & allocations
  let calculatedAmount = 0;
  let allocList = [];

  if (selectedBills.length === 1) {
    const singleBill = selectedBills[0];
    if (isPartial) {
      const partialVal = Number(customPartialAmount) || 0;
      calculatedAmount = partialVal;
      allocList = [{ expenseId: singleBill.expenseId, amount: partialVal }];
    } else {
      calculatedAmount = singleBill.remainingAmount;
      allocList = [{ expenseId: singleBill.expenseId, amount: singleBill.remainingAmount }];
    }
  } else if (selectedBills.length > 1) {
    calculatedAmount = selectedBills.reduce((sum, b) => sum + b.remainingAmount, 0);
    allocList = selectedBills.map(b => ({ expenseId: b.expenseId, amount: b.remainingAmount }));
  }

  const handleToggleBill = (expenseId) => {
    setError('');
    setSelectedBillIds(prev => {
      const exists = prev.includes(expenseId);
      const next = exists ? prev.filter(id => id !== expenseId) : [...prev, expenseId];
      if (next.length !== 1) {
        setIsPartial(false);
        setCustomPartialAmount('');
      }
      return next;
    });
  };

  const handlePayAllOutstanding = () => {
    setError('');
    const allIds = outstandingBills.map(b => b.expenseId);
    setSelectedBillIds(allIds);
    setIsPartial(false);
    setCustomPartialAmount('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!accountId) {
      setError(isUrdu ? "پارٹی منتخب کرنا لازمی ہے۔" : "Please select a party.");
      return;
    }
    if (selectedBills.length === 0) {
      setError(isUrdu ? "کم از کم ایک بل منتخب کریں۔" : "Please select at least one outstanding bill to clear.");
      return;
    }
    if (calculatedAmount <= 0) {
      setError(isUrdu ? "درست رقم درج کریں۔" : "Payment amount must be greater than zero.");
      return;
    }

    if (selectedBills.length === 1 && isPartial) {
      const singleBill = selectedBills[0];
      if (calculatedAmount > singleBill.remainingAmount) {
        setError(isUrdu ? "جزوی رقم باقی رقم سے زیادہ نہیں ہو سکتی۔" : `Partial amount (Rs. ${calculatedAmount}) cannot exceed remaining bill balance (Rs. ${singleBill.remainingAmount}).`);
        return;
      }
    }

    setError('');
    try {
      await onSubmit({
        accountId,
        siteId: siteId || (selectedBills[0] ? selectedBills[0].siteId : null),
        amount: calculatedAmount,
        paymentMethod,
        referenceNo: referenceNo.trim(),
        date,
        remarks: referenceNo.trim() ? `Ref: ${referenceNo.trim()}` : `Settlement for ${selectedBills.length} bill(s)`,
        allocations: allocList
      });

      setConfirmationData({
        partyName: selectedAccount ? selectedAccount.name : '',
        amountPaid: calculatedAmount,
        clearedBillsCount: selectedBills.length
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleClose = () => {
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
            {isUrdu ? "ادائیگی کامیابی سے درج ہو گئی!" : "Bill Clearance Recorded!"}
          </h3>
          <p className="text-xs font-semibold text-ink-muted mb-4">
            {confirmationData.partyName}
          </p>

          <div className="bg-concrete/60 p-3 rounded border border-[#DCDED8] space-y-2 mb-5 text-xs text-left">
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">{isUrdu ? "ادا شدہ رقم:" : "Amount Paid:"}</span>
              <span className="font-bold text-cleared tabular-nums text-sm">
                Rs. {Number(confirmationData.amountPaid).toLocaleString('en-PK')}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[#E0E2DC] pt-1.5">
              <span className="text-ink-muted">{isUrdu ? "کلیئر شدہ بلز:" : "Bills Cleared:"}</span>
              <span className="font-bold text-ink tabular-nums text-xs">
                {confirmationData.clearedBillsCount} {confirmationData.clearedBillsCount === 1 ? 'Bill' : 'Bills'}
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
      <div className="bg-surface rounded-md shadow-2xl border border-[#CBD0D3] w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-3.5 bg-cleared text-white flex items-center justify-between">
          <div>
            <h2 className={`text-base font-bold tracking-tight ${isUrdu ? 'urdu-font text-lg' : ''}`}>
              {isUrdu ? "بل کے مطابق ادائیگی درج کریں" : "Bill-Wise Supplier Payment"}
            </h2>
            <p className="text-[11px] text-white/80">
              {isUrdu ? "کھاتے کے مخصوص بلز کلیئر کریں" : "Select specific outstanding bills to clear"}
            </p>
          </div>
          <button onClick={handleClose} className="p-1 rounded text-white/70 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="p-5 space-y-4 text-xs max-h-[85vh] overflow-y-auto">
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

          {/* OUTSTANDING BILLS SELECTION SECTION */}
          <div className="bg-[#FAFBF9] p-3.5 rounded border border-[#CBD0D3] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-ink text-xs flex items-center gap-1.5">
                <ListChecks className="w-4 h-4 text-cleared" />
                <span>{isUrdu ? "واجب الادا بلز منتخب کریں" : "Outstanding Bills to Clear"}</span>
              </span>
              {outstandingBills.length > 0 && (
                <button
                  type="button"
                  onClick={handlePayAllOutstanding}
                  className="text-[11px] font-bold text-cleared hover:underline flex items-center gap-1"
                >
                  <span>{isUrdu ? "تمام بلز کلیئر کریں" : "Pay All Outstanding"}</span>
                </button>
              )}
            </div>

            {loadingBills ? (
              <div className="py-4 text-center text-ink-muted italic text-xs">
                Loading outstanding bills...
              </div>
            ) : outstandingBills.length === 0 ? (
              <div className="py-4 text-center text-emerald-700 bg-emerald-50 rounded border border-emerald-200 font-semibold text-xs">
                ✓ No outstanding bills found for this supplier.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {outstandingBills.map((bill) => {
                  const isChecked = selectedBillIds.includes(bill.expenseId);
                  return (
                    <div
                      key={bill.expenseId}
                      onClick={() => handleToggleBill(bill.expenseId)}
                      className={`p-2.5 rounded border cursor-pointer transition-all flex items-center justify-between text-xs ${
                        isChecked
                          ? 'bg-emerald-50/70 border-cleared text-ink'
                          : 'bg-surface border-[#CBD0D3] text-ink-muted hover:bg-concrete/60'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {isChecked ? (
                          <CheckSquare className="w-4 h-4 text-cleared shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-ink-light shrink-0" />
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-ink truncate">
                            {bill.billNo} • <span className="text-ink-muted font-normal">{bill.category}</span>
                            {bill.siteName && <span className="text-ink-light font-normal"> ({bill.siteName})</span>}
                          </div>
                          <div className="text-[10px] text-ink-light">
                            Date: {bill.date} {bill.particulars ? `• ${bill.particulars}` : ''}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 pl-2">
                        <div className="font-black text-ink tabular-nums text-xs">
                          Rs. {Number(bill.remainingAmount).toLocaleString('en-PK')}
                        </div>
                        {bill.paidAmount > 0 && (
                          <div className="text-[10px] text-emerald-700 font-medium">
                            Paid: Rs. {Number(bill.paidAmount).toLocaleString('en-PK')}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* SINGLE-BILL PARTIAL CLEARANCE OPTION */}
          {selectedBills.length === 1 && (
            <div className="bg-concrete/60 p-3 rounded border border-[#DCE0D9] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-ink">{selectedBills[0].billNo} Clearance Mode:</span>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1 cursor-pointer font-semibold">
                    <input
                      type="radio"
                      name="clearanceMode"
                      checked={!isPartial}
                      onChange={() => {
                        setIsPartial(false);
                        setCustomPartialAmount('');
                      }}
                    />
                    <span>Full (Rs. {Number(selectedBills[0].remainingAmount).toLocaleString('en-PK')})</span>
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer font-semibold text-baqaya">
                    <input
                      type="radio"
                      name="clearanceMode"
                      checked={isPartial}
                      onChange={() => setIsPartial(true)}
                    />
                    <span>Partial</span>
                  </label>
                </div>
              </div>

              {isPartial && (
                <div className="pt-1 flex items-center gap-2">
                  <span className="font-bold text-xs text-ink-muted">Enter Partial Amount:</span>
                  <div className="relative flex-1">
                    <span className="absolute left-2.5 top-1.5 text-xs font-bold text-ink-light">Rs.</span>
                    <input
                      type="number"
                      min="1"
                      max={selectedBills[0].remainingAmount}
                      value={customPartialAmount}
                      onChange={(e) => setCustomPartialAmount(e.target.value)}
                      placeholder={`Max: ${selectedBills[0].remainingAmount}`}
                      className="w-full pl-8 pr-2 py-1 bg-surface border border-[#CBD0D3] rounded text-xs font-bold text-ink tabular-nums focus:outline-none focus:border-cleared"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TOTAL PAYMENT SUMMARY DISPLAY */}
          <div className="bg-cleared/10 p-3 rounded border border-cleared/30 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase text-cleared block">
                Total Payment Amount
              </span>
              <span className="text-[10px] text-ink-muted">
                {selectedBills.length} Bill(s) Selected
              </span>
            </div>
            <div className="text-xl font-black text-cleared tabular-nums">
              Rs. {Number(calculatedAmount).toLocaleString('en-PK')}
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
              disabled={calculatedAmount <= 0 || selectedBills.length === 0}
              className="px-5 py-2 bg-cleared text-white rounded font-bold hover:bg-emerald-700 shadow-xs flex items-center gap-1.5 text-xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
