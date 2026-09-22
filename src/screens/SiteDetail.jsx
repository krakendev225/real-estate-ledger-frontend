import React, { useState } from 'react';
import { ArrowLeft, Plus, Download, Printer, Search, Calendar, ChevronRight } from 'lucide-react';
import { translations } from '../i18n/translations';
import { exportSiteExpensesToExcel } from '../utils/excelExport';

export default function SiteDetail({
  site,
  onBack,
  onOpenNewExpense,
  onOpenVoucher,
  lang = 'en'
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';

  const [searchQuery, setSearchQuery] = useState('');

  if (!site) return null;

  // Filter expenses by search query (party or description)
  const filteredExpenses = (site.expenses || []).filter(exp => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchParty = (exp.accountName || '').toLowerCase().includes(q);
    const matchPart = (exp.particulars || '').toLowerCase().includes(q);
    const matchBill = (exp.billNo || '').toLowerCase().includes(q);
    return matchParty || matchPart || matchBill;
  });

  const handleExportExcel = () => {
    exportSiteExpensesToExcel(site, filteredExpenses);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Official Print Header */}
      <div className="print-only mb-6 text-center border-b-2 border-black pb-4">
        <h1 className="text-xl font-bold uppercase tracking-wider">Real Estate Business Management ERP</h1>
        <h2 className="text-base font-semibold mt-1">Site Expense Statement — {site.name}</h2>
        <p className="text-xs text-gray-600 mt-0.5">
          Location: {site.location || 'N/A'} {site.area ? `| Area: ${site.area}` : ''} | Report Date: {new Date().toLocaleDateString('en-PK')}
        </p>
      </div>

      {/* Top Bar: Back button + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-ink bg-surface border border-[#CBD0D3] rounded hover:bg-concrete transition-colors shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isUrdu ? "واپس سائٹس پر جائیں" : "Back to Sites"}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface text-ink border border-[#CBD0D3] hover:bg-concrete text-xs font-semibold rounded shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-ink-light" />
            <span>{t.exportExcel}</span>
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface text-ink border border-[#CBD0D3] hover:bg-concrete text-xs font-semibold rounded shadow-xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-ink-light" />
            <span>{t.printReport}</span>
          </button>
          <button
            onClick={() => onOpenNewExpense()}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-registry text-white hover:bg-registry-hover text-xs font-bold rounded shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{t.newExpense}</span>
          </button>
        </div>
      </div>

      {/* Clean Register Header Card */}
      <div className="bg-surface p-5 sm:p-6 rounded-md border border-[#CBD0D3] shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className={`text-2xl sm:text-3xl font-black text-ink tracking-tight ${isUrdu ? 'urdu-font text-3xl' : ''}`}>
              {site.name}
            </h1>
            {site.location && (
              <p className="text-xs text-ink-muted mt-0.5">
                {site.location} {site.area ? `• ${site.area}` : ''}
              </p>
            )}
          </div>

          {/* Key Figures: TOTAL COST → PAID AMOUNT → PENDING PAYMENT */}
          <div className="flex items-center gap-6 text-right">
            <div>
              <span className="text-[11px] font-bold uppercase text-ink-light block">
                {isUrdu ? t.totalCost : "TOTAL COST"}
              </span>
              <div className="text-2xl sm:text-3xl font-black text-ink tabular-nums tracking-tight">
                Rs. {Number(site.totalCost ?? site.totalSpent ?? 0).toLocaleString('en-PK')}
              </div>
            </div>

            <div className="border-l border-[#E8EAE4] pl-6">
              <span className="text-[11px] font-bold uppercase text-ink-light block">
                {isUrdu ? t.paidAmount : "PAID AMOUNT"}
              </span>
              <div className="text-2xl sm:text-3xl font-black text-emerald-700 tabular-nums tracking-tight">
                Rs. {Number(site.paidAmount ?? site.totalPaid ?? 0).toLocaleString('en-PK')}
              </div>
            </div>

            <div className="border-l border-[#E8EAE4] pl-6">
              <span className="text-[11px] font-bold uppercase text-baqaya block">
                {isUrdu ? t.pendingPayment : "PENDING PAYMENT"}
              </span>
              <div className="text-2xl sm:text-3xl font-black text-baqaya tabular-nums tracking-tight">
                Rs. {Number(site.pendingPayment ?? site.totalBaqaya ?? site.payable ?? 0).toLocaleString('en-PK')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Search */}
      <div className="flex items-center justify-between gap-3 no-print">
        <div className="relative w-full max-w-xs">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-ink-light" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isUrdu ? "پارٹی یا تفصیل تلاش کریں..." : "Search party or description..."}
            className="w-full pl-9 pr-3 py-1.5 bg-surface border border-[#CBD0D3] rounded text-ink text-xs focus:outline-none focus:border-registry"
          />
        </div>

        <span className="text-xs text-ink-muted">
          {filteredExpenses.length} {isUrdu ? "اخراجات" : "Expenses"}
        </span>
      </div>

      {/* ================= SIMPLE 5-COLUMN REGISTER TABLE ================= */}
      <div className="bg-surface rounded-md border border-[#CBD0D3] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#FAFBF9] text-ink border-b border-[#D7D9D3] font-bold text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4 w-28">Date</th>
                <th className="py-3 px-4">Party / Supplier</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 text-center w-28">Payment</th>
                <th className="py-3 px-4 text-right w-36">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAECE6]">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-ink-muted italic">
                    {isUrdu ? "کوئی خرچہ ریکارڈ نہیں ملا۔" : "No expense records found."}
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((exp) => (
                  <tr
                    key={exp.id}
                    onClick={() => onOpenVoucher && onOpenVoucher(exp.id)}
                    className="hover:bg-concrete/60 cursor-pointer transition-colors group"
                    title="Click to view details / print voucher"
                  >
                    {/* Date */}
                    <td className="py-3 px-4 font-semibold text-ink whitespace-nowrap tabular-nums">
                      {exp.date}
                    </td>

                    {/* Party */}
                    <td className="py-3 px-4 font-bold text-ink whitespace-nowrap">
                      {exp.accountName}
                    </td>

                    {/* Description */}
                    <td className="py-3 px-4 font-medium text-ink">
                      <div className="truncate max-w-md">
                        {exp.particulars}
                      </div>
                      {exp.quantity && (
                        <span className="text-[11px] text-ink-light">
                          ({exp.quantity} {exp.unit || ''})
                        </span>
                      )}
                    </td>

                    {/* Payment Mode */}
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        exp.paymentMode === 'cash'
                          ? 'bg-cleared-bg text-cleared border border-cleared-border'
                          : 'bg-baqaya-bg text-baqaya border border-baqaya-border'
                      }`}>
                        {exp.paymentMode === 'cash' ? "Cash" : "Credit"}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className="py-3 px-4 text-right font-black text-ink tabular-nums text-sm whitespace-nowrap">
                      Rs. {Number(exp.amount).toLocaleString('en-PK')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {/* Simple Total Footer */}
            <tfoot>
              <tr className="bg-concrete/70 font-bold border-t-2 border-ink text-ink text-xs">
                <td colSpan="4" className="py-3 px-4 uppercase text-right tracking-wider">
                  {t.totalSpent}:
                </td>
                <td className="py-3 px-4 text-right text-base text-registry tabular-nums whitespace-nowrap">
                  Rs. {Number(site.totalCost || 0).toLocaleString('en-PK')}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
