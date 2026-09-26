import React, { useState } from 'react';
import { Calendar, Printer, Download, Banknote, Landmark } from 'lucide-react';
import { translations } from '../i18n/translations';
import { exportDailyRokarToExcel } from '../utils/excelExport';

export default function DailyRokar({
  rokarData,
  onFilterChange,
  lang = 'en'
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';

  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [methodFilter, setMethodFilter] = useState('All');

  const items = rokarData?.items || [];
  const totalOutflow = rokarData?.totalOutflow || 0;

  const handleApplyFilter = () => {
    onFilterChange({
      from: dateFrom,
      to: dateTo,
      method: methodFilter
    });
  };

  const handleReset = () => {
    setDateFrom('');
    setDateTo('');
    setMethodFilter('All');
    onFilterChange({});
  };

  const handleExportExcel = () => {
    exportDailyRokarToExcel(rokarData);
  };

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="bg-surface p-5 rounded-erp border border-erp-border shadow-erp flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-registry text-white">
              {isUrdu ? "روزنامچہ روکڑ بہی" : "DAILY CASHBOOK REGISTER"}
            </span>
            <span className="text-xs text-ink-muted">
              {isUrdu ? "تمام نقد اخراجات اور بینک ادائیگیاں" : "Direct Site Cash Outflows & Bank Settlements"}
            </span>
          </div>
          <h1 className={`text-xl sm:text-2xl font-bold text-ink tracking-tight uppercase ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
            {isUrdu ? "روزنامچہ روکڑ (کیش و بینک ادائیگی)" : "Daily Rokar & Cash Register"}
          </h1>
          <p className="text-xs text-ink-muted mt-1">
            Single chronological record of all money leaving site cash and bank accounts.
          </p>
        </div>

        {/* Total Cash/Bank Outflow */}
        <div className="text-right bg-workspace p-3.5 rounded-md border border-erp-border min-w-[200px]">
          <span className="text-[10px] uppercase font-semibold text-ink-light block">
            {isUrdu ? "کل نقد و بینک اخراج (آؤٹ فلو)" : "TOTAL CASH / BANK OUTFLOW"}
          </span>
          <div className="text-xl sm:text-2xl font-bold text-registry tabular-nums tracking-tight mt-0.5">
            Rs. {Number(totalOutflow).toLocaleString('en-PK')}
          </div>
          <span className="text-[11px] text-ink-muted">
            {items.length} Transactions Recorded
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-surface p-3 rounded-erp border border-erp-border flex flex-wrap items-center justify-between gap-3 text-xs shadow-erp no-print">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-ink-light" />
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-2.5 py-1 bg-surface border border-erp-border rounded-md text-xs text-ink font-medium"
              title="From Date"
            />
            <span className="text-ink-light">-</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-2.5 py-1 bg-surface border border-erp-border rounded-md text-xs text-ink font-medium"
              title="To Date"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-ink-muted">Method:</span>
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="px-2.5 py-1 bg-surface border border-erp-border rounded-md text-xs text-ink"
            >
              <option value="All">{t.all}</option>
              <option value="cash">Cash (روکڑ)</option>
              <option value="bank">Bank / Cheque (بینک)</option>
            </select>
          </div>

          <button
            onClick={handleApplyFilter}
            className="px-3 py-1 bg-registry text-white font-bold rounded-md text-xs hover:bg-registry-hover transition-colors"
          >
            Apply
          </button>
          {(dateFrom || dateTo || methodFilter !== 'All') && (
            <button
              onClick={handleReset}
              className="text-xs text-baqaya font-semibold underline"
            >
              Reset
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3 py-1 bg-surface text-ink border border-erp-border rounded-md text-xs font-bold hover:bg-concrete shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-ink-light" />
            <span>Export Excel</span>
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1 bg-surface text-ink border border-erp-border rounded-md text-xs font-bold hover:bg-concrete shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t.printReport}</span>
          </button>
        </div>
      </div>

      {/* Rokar Register Table Container */}
      <div className="bg-surface rounded-erp border border-erp-border overflow-hidden shadow-erp">
        <div className="px-4 py-2.5 bg-erp-cardHeader border-b border-erp-border flex items-center justify-between text-xs font-bold text-ink">
          <span>{isUrdu ? "روزنامچہ اندراجات (کرونولوجیکل ترتیب)" : "ROKAR ENTRIES (CHRONOLOGICAL OUTFLOW)"}</span>
          <span className="text-[11px] text-ink-muted italic">Sorted newest first</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[750px]">
            <thead>
              <tr className="bg-erp-cardHeader text-ink border-b border-erp-border font-semibold text-[11px] uppercase tracking-wider">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Ref / Voucher #</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Party / Paid To</th>
                <th className="py-2.5 px-3">Particulars</th>
                <th className="py-2.5 px-3">Site / Target</th>
                <th className="py-2.5 px-3 text-center">Payment Channel</th>
                <th className="py-2.5 px-3 text-right">Outflow Amount (PKR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-erp-border">
              {items.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-ink-muted italic">
                    No rokar entries found for the selected period.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-workspace transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-ink whitespace-nowrap tabular-nums">
                      {item.date}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-ink-muted whitespace-nowrap">
                      {item.refNo}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        item.type === 'expense'
                          ? 'bg-amber-100 text-amber-900 border border-amber-200'
                          : 'bg-emerald-100 text-cleared border border-emerald-200'
                      }`}>
                        {item.type === 'expense' ? "Site Expense" : "Khata Settlement"}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-ink whitespace-nowrap">
                      {item.party}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-ink max-w-xs truncate">
                      {item.particulars}
                    </td>
                    <td className="py-2.5 px-3 text-ink-muted whitespace-nowrap">
                      {item.site || "General Liability"}
                    </td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 font-semibold text-[11px]">
                        {item.method === 'cash' ? (
                          <span className="text-cleared flex items-center gap-1">
                            <Banknote className="w-3.5 h-3.5" /> Cash
                          </span>
                        ) : (
                          <span className="text-blue-700 flex items-center gap-1">
                            <Landmark className="w-3.5 h-3.5" /> Bank
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-ink tabular-nums text-xs sm:text-sm whitespace-nowrap">
                      Rs. {Number(item.amount).toLocaleString('en-PK')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="bg-workspace font-bold border-t-2 border-ink text-ink text-xs">
                <td colSpan="7" className="py-3 px-3 uppercase text-right tracking-wider font-bold">
                  TOTAL CASH / BANK DISBURSEMENTS:
                </td>
                <td className="py-3 px-3 text-right text-xs sm:text-sm text-registry tabular-nums whitespace-nowrap font-bold">
                  Rs. {Number(totalOutflow).toLocaleString('en-PK')}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
