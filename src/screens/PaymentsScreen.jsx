import React, { useState, useMemo } from 'react';
import { Plus, Search, Landmark, Banknote, FileCheck } from 'lucide-react';
import { translations } from '../i18n/translations';

export default function PaymentsScreen({
  payments = [],
  accounts = [],
  sites = [],
  onOpenPayment,
  onOpenPartyKhata,
  onOpenSiteCategory,
  lang = 'en',
  currentUser
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';

  // Filters
  const [selectedMonth, setSelectedMonth] = useState('2026-09');
  const [selectedSiteId, setSelectedSiteId] = useState('All');
  const [selectedAccountId, setSelectedAccountId] = useState('All');
  const [selectedMethod, setSelectedMethod] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Filtered payments list
  const filteredPayments = useMemo(() => {
    return payments.filter(p => {
      if (selectedMonth && !p.date.startsWith(selectedMonth)) return false;
      if (selectedSiteId !== 'All' && p.siteId !== selectedSiteId) return false;
      if (selectedAccountId !== 'All' && p.accountId !== selectedAccountId) return false;
      if (selectedMethod !== 'All' && p.paymentMethod !== selectedMethod) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchParty = (p.partyName || '').toLowerCase().includes(q);
        const matchRef = (p.referenceNo || '').toLowerCase().includes(q);
        const matchRem = (p.remarks || '').toLowerCase().includes(q);
        return matchParty || matchRef || matchRem;
      }
      return true;
    });
  }, [payments, selectedMonth, selectedSiteId, selectedAccountId, selectedMethod, searchQuery]);

  // Monthly summary metrics
  const totalPaidMonth = filteredPayments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const cashPaidMonth = filteredPayments
    .filter(p => p.paymentMethod === 'cash')
    .reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const bankPaidMonth = filteredPayments
    .filter(p => p.paymentMethod === 'bank')
    .reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const chequePaidMonth = filteredPayments
    .filter(p => p.paymentMethod === 'cheque')
    .reduce((s, p) => s + (Number(p.amount) || 0), 0);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-erp-border pb-4">
        <div>
          <h1 className={`text-xl sm:text-2xl font-bold text-ink tracking-tight ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
            {t.paymentsTitle}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            {isUrdu ? "تمام سائٹس اور سپلائرز کی نقد و بینک ادائیگیوں کا مرکزی رجسٹر" : "Central payment register across all construction sites and parties"}
          </p>
        </div>

        {currentUser?.role === 'admin' && (
          <button
            onClick={() => onOpenPayment(null)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-cleared text-white rounded-md font-bold text-xs hover:bg-emerald-700 transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.recordPayment}</span>
          </button>
        )}
      </div>

      {/* MONTHLY SUMMARY KPI METRICS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Total Payments */}
        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-erp">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-light block mb-1">
            Total Payments (Filtered)
          </span>
          <div className="text-lg sm:text-2xl font-bold text-ink tabular-nums tracking-tight">
            Rs. {Number(totalPaidMonth).toLocaleString('en-PK')}
          </div>
          <span className="text-[11px] text-ink-muted">
            {filteredPayments.length} Payments Disbursed
          </span>
        </div>

        {/* Cash Payments */}
        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-erp">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-cleared block mb-1 flex items-center gap-1">
            <Banknote className="w-3.5 h-3.5" /> Cash
          </span>
          <div className="text-lg sm:text-2xl font-bold text-cleared tabular-nums tracking-tight">
            Rs. {Number(cashPaidMonth).toLocaleString('en-PK')}
          </div>
          <span className="text-[11px] text-ink-muted">
            Paid directly on site
          </span>
        </div>

        {/* Bank Payments */}
        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-erp">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-700 block mb-1 flex items-center gap-1">
            <Landmark className="w-3.5 h-3.5" /> Bank Online
          </span>
          <div className="text-lg sm:text-2xl font-bold text-blue-700 tabular-nums tracking-tight">
            Rs. {Number(bankPaidMonth).toLocaleString('en-PK')}
          </div>
          <span className="text-[11px] text-ink-muted">
            Online bank transfers
          </span>
        </div>

        {/* Cheque Payments */}
        <div className="bg-surface p-4 rounded-erp border border-erp-border shadow-erp">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-700 block mb-1 flex items-center gap-1">
            <FileCheck className="w-3.5 h-3.5" /> Cheque / Pay Order
          </span>
          <div className="text-lg sm:text-2xl font-bold text-purple-700 tabular-nums tracking-tight">
            Rs. {Number(chequePaidMonth).toLocaleString('en-PK')}
          </div>
          <span className="text-[11px] text-ink-muted">
            Cleared through cheques
          </span>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="bg-surface p-3 rounded-erp border border-erp-border flex flex-wrap items-center justify-between gap-3 text-xs shadow-erp no-print">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Month Filter */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-ink-muted">Month:</span>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-2.5 py-1.5 bg-surface border border-erp-border rounded-md text-xs text-ink font-semibold"
            />
          </div>

          {/* Site Filter */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-ink-muted">Site:</span>
            <select
              value={selectedSiteId}
              onChange={(e) => setSelectedSiteId(e.target.value)}
              className="px-2.5 py-1.5 bg-surface border border-erp-border rounded-md text-xs text-ink"
            >
              <option value="All">All Sites</option>
              {sites.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          {/* Party Filter */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-ink-muted">Party:</span>
            <select
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="px-2.5 py-1.5 bg-surface border border-erp-border rounded-md text-xs text-ink max-w-[160px]"
            >
              <option value="All">All Parties</option>
              {accounts.map(a => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>

          {/* Method Filter */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-ink-muted">Method:</span>
            <select
              value={selectedMethod}
              onChange={(e) => setSelectedMethod(e.target.value)}
              className="px-2.5 py-1.5 bg-surface border border-erp-border rounded-md text-xs text-ink"
            >
              <option value="All">All Methods</option>
              <option value="cash">Cash</option>
              <option value="bank">Bank</option>
              <option value="cheque">Cheque</option>
            </select>
          </div>

          {(selectedMonth !== '2026-09' || selectedSiteId !== 'All' || selectedAccountId !== 'All' || selectedMethod !== 'All') && (
            <button
              onClick={() => {
                setSelectedMonth('2026-09');
                setSelectedSiteId('All');
                setSelectedAccountId('All');
                setSelectedMethod('All');
                setSearchQuery('');
              }}
              className="text-xs font-semibold text-baqaya underline ml-1"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Search */}
        <div className="relative min-w-[200px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-ink-light" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search party or reference..."
            className="w-full pl-9 pr-3 py-1.5 bg-surface border border-erp-border rounded-md text-xs text-ink focus:outline-none focus:border-cleared"
          />
        </div>
      </div>

      {/* CENTRALIZED PAYMENTS TABLE CONTAINER */}
      <div className="bg-surface rounded-erp border border-erp-border overflow-hidden shadow-erp">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[650px]">
            <thead>
              <tr className="bg-erp-cardHeader text-ink border-b border-erp-border font-semibold text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4 w-28">Date</th>
                <th className="py-3 px-4 w-28">Context</th>
                <th className="py-3 px-4">Party / Supplier</th>
                <th className="py-3 px-4">Site</th>
                <th className="py-3 px-4">Particulars</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4 text-right w-36">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-erp-border">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-ink-muted italic">
                    No payment records match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((pay) => {
                  const isKhataPayment = pay.supplierId !== null && pay.supplierId !== undefined;
                  const isSiteClearance = pay.supplierId === null && pay.expenseId !== null && pay.siteId !== null;

                  return (
                    <tr key={pay.id} className="hover:bg-workspace transition-colors">
                      {/* Date */}
                      <td className="py-3 px-4 font-semibold text-ink whitespace-nowrap tabular-nums">
                        {pay.date}
                      </td>

                      {/* Context Type Badge */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        {isKhataPayment ? (
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-50 text-purple-800 border border-purple-200">
                            Khata Payment
                          </span>
                        ) : isSiteClearance ? (
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-800 border border-blue-200">
                            Site Clearance
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-concrete text-ink-muted border border-erp-border">
                            Unlinked
                          </span>
                        )}
                      </td>

                      {/* Party / Supplier Context-Aware Link */}
                      <td className="py-3 px-4 font-bold text-ink whitespace-nowrap">
                        {isKhataPayment ? (
                          <button
                            onClick={() => onOpenPartyKhata && onOpenPartyKhata(pay.supplierId)}
                            className="text-registry hover:underline text-left font-bold"
                            title="Open Supplier Khata Detail"
                          >
                            {pay.partyName}
                          </button>
                        ) : isSiteClearance ? (
                          <button
                            onClick={() => onOpenSiteCategory && onOpenSiteCategory(pay.siteId, pay.category, pay.expenseId)}
                            className="text-blue-700 hover:underline text-left font-bold"
                            title="Open Site Category Ledger"
                          >
                            {pay.partyName}
                          </button>
                        ) : (
                          <span className="text-ink text-left font-bold">{pay.partyName}</span>
                        )}
                        {pay.partyCategory && (
                          <span className="text-[10px] text-ink-light block font-normal">
                            {pay.partyCategory}
                          </span>
                        )}
                      </td>

                      {/* Site */}
                      <td className="py-3 px-4 text-ink whitespace-nowrap font-medium">
                        {pay.siteName || "—"}
                      </td>

                      {/* Particulars */}
                      <td className="py-3 px-4 text-ink-muted font-medium">
                        {pay.referenceNo && (
                          <span className="font-mono text-ink mr-2">{pay.referenceNo}</span>
                        )}
                        <span>{pay.remarks || (isKhataPayment ? "Khata settlement" : "Direct clearance")}</span>
                      </td>

                      {/* Payment Method */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 font-semibold text-xs">
                          {pay.paymentMethod === 'cash' ? (
                            <span className="text-cleared flex items-center gap-1">
                              <Banknote className="w-3.5 h-3.5" /> Cash
                            </span>
                          ) : pay.paymentMethod === 'bank' ? (
                            <span className="text-blue-700 flex items-center gap-1">
                              <Landmark className="w-3.5 h-3.5" /> Bank
                            </span>
                          ) : (
                            <span className="text-purple-700 flex items-center gap-1">
                              <FileCheck className="w-3.5 h-3.5" /> Cheque
                            </span>
                          )}
                        </span>
                      </td>

                      {/* Amount */}
                      <td className="py-3 px-4 text-right font-bold text-cleared tabular-nums text-xs sm:text-sm whitespace-nowrap">
                        Rs. {Number(pay.amount).toLocaleString('en-PK')}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            <tfoot>
              <tr className="bg-workspace font-bold border-t-2 border-ink text-ink text-xs">
                <td colSpan="6" className="py-3 px-4 uppercase text-right tracking-wider">
                  TOTAL DISBURSED:
                </td>
                <td className="py-3 px-4 text-right text-xs sm:text-sm text-cleared tabular-nums whitespace-nowrap font-bold">
                  Rs. {Number(totalPaidMonth).toLocaleString('en-PK')}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
