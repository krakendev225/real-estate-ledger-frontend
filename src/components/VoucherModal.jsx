import React from 'react';
import { X, Printer, HardHat, CheckCircle2 } from 'lucide-react';
import { numberToWordsPKR } from '../utils/numberToWords';

export default function VoucherModal({ isOpen, onClose, expense, lang = 'en' }) {
  if (!isOpen || !expense) return null;

  const isUrdu = lang === 'ur';
  const handlePrint = () => {
    window.print();
  };

  const formattedAmount = Number(expense.amount || 0).toLocaleString('en-PK');
  const amountWords = numberToWordsPKR(expense.amount);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 backdrop-blur-xs p-4 overflow-y-auto">
      {/* Modal Wrapper */}
      <div className="bg-surface rounded-md shadow-2xl border border-[#CBD0D3] w-full max-w-2xl my-6 overflow-hidden flex flex-col print-page">
        {/* Modal Top Control Bar (Hidden on print) */}
        <div className="px-5 py-3 bg-registry text-white flex items-center justify-between no-print">
          <div className="flex items-center gap-2">
            <Printer className="w-4 h-4 text-white/80" />
            <span className="font-bold text-sm">
              {isUrdu ? "آفیشل سائٹ واؤچر (A5 پرنٹ)" : "Official Site Voucher (A5 Printable)"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1 bg-white text-registry text-xs font-bold rounded shadow-xs hover:bg-white/90 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isUrdu ? "پرنٹ کریں" : "Print (A5)"}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable A5 Voucher Sheet */}
        <div className="p-6 sm:p-8 bg-surface a5-voucher-print text-ink flex-1">
          {/* Company Header */}
          <div className="border-b-2 border-ink pb-4 mb-4 flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded bg-registry flex items-center justify-center text-white print:border print:border-black">
                <HardHat className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight text-ink uppercase">
                  Al-Rehman Real Estate & Developers
                </h1>
                <p className="text-xs font-semibold text-ink-muted">
                  Islamabad & Rawalpindi Development Operations
                </p>
                <p className="text-[10px] text-ink-light">
                  Head Office: Blue Area, Islamabad | Site Office Phone: 051-5544100
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="inline-block px-2.5 py-1 bg-concrete border border-[#CBD0D3] rounded text-xs font-bold uppercase tracking-wider">
                {expense.paymentMode === 'cash' ? "CASH VOUCHER" : "CREDIT EXPENSE VOUCHER"}
              </div>
              <div className="text-[11px] font-bold text-ink mt-1 tabular-nums">
                Voucher #: <span className="font-mono">{expense.billNo || `VCH-${expense.id.slice(-4).toUpperCase()}`}</span>
              </div>
              <div className="text-[11px] text-ink-muted tabular-nums">
                Date: {expense.date}
              </div>
            </div>
          </div>

          {/* Site & Khata Key Information Grid */}
          <div className="grid grid-cols-2 gap-3 mb-4 text-xs bg-concrete/60 p-3 rounded border border-[#DCDED8]">
            <div>
              <span className="text-[10px] uppercase font-bold text-ink-light block">Project / Site</span>
              <span className="font-bold text-ink text-sm block">{expense.siteName}</span>
              <span className="text-[11px] text-ink-muted">{expense.siteLocation || 'Main Development Sector'}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-ink-light block">Vendor / Khata</span>
              <span className="font-bold text-ink text-sm block">{expense.accountName}</span>
              <span className="text-[11px] text-ink-muted">{expense.accountPhone || expense.accountCategory || 'Materials & Civil'}</span>
            </div>
          </div>

          {/* Details Table */}
          <table className="w-full text-xs border-collapse border border-ink/20 mb-4">
            <thead>
              <tr className="bg-concrete text-ink font-bold border-b border-ink/20">
                <th className="py-2 px-2.5 text-left border-r border-ink/20">Sr.</th>
                <th className="py-2 px-2.5 text-left border-r border-ink/20">Particulars & Description</th>
                <th className="py-2 px-2.5 text-center border-r border-ink/20">Category</th>
                <th className="py-2 px-2.5 text-center border-r border-ink/20">Qty / Unit</th>
                <th className="py-2 px-2.5 text-right">Amount (PKR)</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-ink/20">
                <td className="py-3 px-2.5 text-center border-r border-ink/20 font-semibold">1</td>
                <td className="py-3 px-2.5 border-r border-ink/20">
                  <div className="font-bold text-ink">{expense.particulars}</div>
                  <div className="text-[11px] text-ink-muted mt-0.5">
                    Stage: {expense.stage || "Civil Work"} 
                    {expense.vehicleNo && ` | Vehicle: ${expense.vehicleNo}`}
                    {expense.billNo && ` | Supplier Bill: ${expense.billNo}`}
                  </div>
                  {expense.remarks && (
                    <div className="text-[10px] text-ink-light italic mt-1">
                      Note: {expense.remarks}
                    </div>
                  )}
                </td>
                <td className="py-3 px-2.5 text-center border-r border-ink/20 font-medium">
                  {expense.category}
                </td>
                <td className="py-3 px-2.5 text-center border-r border-ink/20 font-medium tabular-nums">
                  {expense.quantity ? `${expense.quantity} ${expense.unit || ''}`.trim() : "-"}
                </td>
                <td className="py-3 px-2.5 text-right font-bold tabular-nums text-sm">
                  Rs. {formattedAmount}
                </td>
              </tr>
              {/* Grand Total Row */}
              <tr className="bg-concrete/40 font-bold border-t-2 border-ink">
                <td colSpan="4" className="py-2 px-2.5 text-right border-r border-ink/20 uppercase text-[11px]">
                  Total Amount (Rupees)
                </td>
                <td className="py-2 px-2.5 text-right text-base text-registry tabular-nums">
                  Rs. {formattedAmount}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Amount in Words */}
          <div className="bg-[#FAFBF9] p-2.5 rounded border border-[#E0E2DC] mb-6 text-xs">
            <span className="font-bold uppercase text-[10px] text-ink-light block">Amount in Words:</span>
            <span className="font-bold text-ink italic">{amountWords}</span>
          </div>

          {/* Payment Status & Invariant Note */}
          <div className="flex items-center justify-between mb-8 text-[11px] text-ink-muted">
            <div className="flex items-center gap-1.5">
              <span className="font-bold uppercase text-[10px]">Payment Terms:</span>
              <span className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase ${
                expense.paymentMode === 'cash' ? 'bg-cleared-bg text-cleared' : 'bg-baqaya-bg text-baqaya'
              }`}>
                {expense.paymentMode === 'cash' ? "Cleared On-Site (Cash Paid)" : "Credit / Posted to Khata Payable"}
              </span>
            </div>
            <div className="text-right italic">
              System Generated Entry • Verified Site Record
            </div>
          </div>

          {/* Official Signatures Grid */}
          <div className="grid grid-cols-3 gap-6 pt-6 border-t border-dashed border-ink/30 text-center text-xs">
            <div>
              <div className="h-10"></div>
              <div className="border-t border-ink pt-1 font-semibold text-ink">
                Prepared By (Site Munshi)
              </div>
              <span className="text-[10px] text-ink-light">Rasheed Ahmad</span>
            </div>
            <div>
              <div className="h-10"></div>
              <div className="border-t border-ink pt-1 font-semibold text-ink">
                Site Incharge / Engineer
              </div>
              <span className="text-[10px] text-ink-light">Engr. Tariq Mehmood</span>
            </div>
            <div>
              <div className="h-10"></div>
              <div className="border-t border-ink pt-1 font-semibold text-ink">
                Receiver Signature / Thumb
              </div>
              <span className="text-[10px] text-ink-light">Vendor / Driver</span>
            </div>
          </div>
        </div>

        {/* Modal Bottom Close (No Print) */}
        <div className="px-6 py-3 bg-concrete border-t border-[#D7D9D3] flex justify-end no-print">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-ink text-white rounded text-xs font-bold hover:bg-ink-muted transition-colors"
          >
            {isUrdu ? "بند کریں" : "Close"}
          </button>
        </div>
      </div>
    </div>
  );
}
