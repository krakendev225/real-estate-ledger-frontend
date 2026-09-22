import React from 'react';
import { ArrowLeft, Plus, Download, Printer, Phone, ExternalLink } from 'lucide-react';
import { translations } from '../i18n/translations';
import { exportKhataToExcel } from '../utils/excelExport';

export default function KhataDetail({
  ledger,
  onBack,
  onOpenPayment,
  onOpenCategoryLedger,
  lang = 'en',
  currentUser
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';
  const [filterStatus, setFilterStatus] = React.useState('all'); // 'all' | 'outstanding' | 'paid'

  if (!ledger || !ledger.account) return null;

  const { account, rows, totalDebit, totalCredit, finalBaqaya } = ledger;
  const isDue = finalBaqaya > 0;
  const isAdvance = finalBaqaya < 0;

  const filteredRows = rows.filter(r => {
    if (filterStatus === 'all') return true;
    if (r.type === 'payment') return true;
    if (filterStatus === 'outstanding') return r.status === 'unpaid' || r.status === 'partial';
    if (filterStatus === 'paid') return r.status === 'paid';
    return true;
  });

  const handleExportExcel = () => {
    exportKhataToExcel(account, rows, { totalDebit, totalCredit, finalBaqaya });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Official Print Header */}
      <div className="print-only mb-6 text-center border-b-2 border-black pb-4">
        <h1 className="text-xl font-bold uppercase tracking-wider">Real Estate Business Management ERP</h1>
        <h2 className="text-base font-semibold mt-1">Supplier Khata Statement — {account.name}</h2>
        <p className="text-xs text-gray-600 mt-0.5">
          Category: {account.category} {account.person ? `| Person: ${account.person}` : ''} | Report Date: {new Date().toLocaleDateString('en-PK')}
        </p>
      </div>

      {/* Top Bar: Back + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-ink bg-surface border border-erp-border rounded-md hover:bg-concrete transition-colors shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isUrdu ? "واپس تمام کھاتوں پر جائیں" : "Back to Khatas"}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface text-ink border border-erp-border hover:bg-concrete text-xs font-semibold rounded-md shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-ink-light" />
            <span>{t.exportExcel}</span>
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface text-ink border border-erp-border hover:bg-concrete text-xs font-semibold rounded-md shadow-xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-ink-light" />
            <span>{t.printKhata}</span>
          </button>
          {currentUser?.role === 'admin' && (
            <button
              onClick={() => onOpenPayment(account.id)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-cleared text-white hover:bg-emerald-700 text-xs font-bold rounded-md shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.recordPayment}</span>
            </button>
          )}
        </div>
      </div>

      {/* Traditional Physical Khata Header */}
      <div className="bg-surface p-5 sm:p-6 rounded-erp border border-erp-border shadow-erp">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-registry bg-registry-light px-2 py-0.5 rounded border border-registry-border">
              {account.category} Khata
            </span>
            <h1 className={`text-xl sm:text-2xl font-bold text-ink tracking-tight mt-1.5 ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
              {account.name}
            </h1>
            <div className="flex items-center gap-3 text-xs text-ink-muted mt-1">
              {account.person && <span>{account.person}</span>}
              {account.phone && (
                <span className="flex items-center gap-1 text-ink-light">
                  <Phone className="w-3 h-3" />
                  {account.phone}
                </span>
              )}
              {account.city && <span>• {account.city}</span>}
            </div>
          </div>

          {/* Prominent Baqaya Box */}
          <div className="text-right bg-workspace p-4 rounded-md border border-erp-border min-w-[200px]">
            <span className="text-[10px] sm:text-[11px] font-semibold uppercase text-ink-light block">
              {t.baqaya}
            </span>
            <div className={`text-xl sm:text-2xl font-bold tabular-nums tracking-tight mt-0.5 ${
              isDue ? 'text-baqaya' : (isAdvance ? 'text-advance' : 'text-cleared')
            }`}>
              {isDue 
                ? `Rs. ${Number(finalBaqaya).toLocaleString('en-PK')}`
                : (isAdvance 
                    ? `Rs. ${Number(Math.abs(finalBaqaya)).toLocaleString('en-PK')} (Adv)`
                    : 'Rs. 0')}
            </div>
            <span className="text-[10px] text-ink-muted">
              {isDue ? "Amount owed to supplier" : (isAdvance ? "Advance paid to contractor" : "Khata settled")}
            </span>
          </div>
        </div>
      </div>

      {/* KHATA STATEMENT TABLE CONTAINER */}
      <div className="bg-surface rounded-erp border border-erp-border overflow-hidden shadow-erp">
        <div className="px-4 py-2.5 bg-erp-cardHeader border-b border-erp-border flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-ink">
          <span>COMPLETE RUNNING STATEMENT</span>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-ink-muted">Filter Bills:</span>
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${filterStatus === 'all' ? 'bg-registry text-white' : 'bg-surface text-ink border border-erp-border'}`}
            >
              All
            </button>
            <button
              onClick={() => setFilterStatus('outstanding')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${filterStatus === 'outstanding' ? 'bg-baqaya text-white' : 'bg-surface text-ink border border-erp-border'}`}
            >
              Outstanding
            </button>
            <button
              onClick={() => setFilterStatus('paid')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${filterStatus === 'paid' ? 'bg-cleared text-white' : 'bg-surface text-ink border border-erp-border'}`}
            >
              Paid
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-erp-cardHeader text-ink border-b border-erp-border font-semibold text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4 w-28">Date</th>
                <th className="py-3 px-4">Site</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Particulars / Transaction</th>
                <th className="py-3 px-4 text-right w-32">Debit (Jama)</th>
                <th className="py-3 px-4 text-right w-32">Credit (Adaigi)</th>
                <th className="py-3 px-4 text-right w-36">Baqaya</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-erp-border">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-ink-muted italic">
                    No transactions match the selected filter.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row, idx) => (
                  <tr key={row.id || idx} className="hover:bg-workspace transition-colors">
                    {/* Date */}
                    <td className="py-3 px-4 font-semibold text-ink whitespace-nowrap tabular-nums">
                      {row.date}
                    </td>

                    {/* Site */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {row.siteId ? (
                        <button
                          onClick={() => onOpenCategoryLedger && onOpenCategoryLedger(row.siteId, row.category || 'Cement')}
                          className="font-bold text-registry hover:underline flex items-center gap-1 text-left"
                          title="Open Site Category Ledger"
                        >
                          <span>{row.siteName}</span>
                          <ExternalLink className="w-3 h-3 opacity-60" />
                        </button>
                      ) : (
                        <span className="text-ink-light italic">General / Office</span>
                      )}
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {row.category ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-workspace border border-erp-border text-ink">
                          {row.category}
                        </span>
                      ) : (
                        <span className="text-ink-light">—</span>
                      )}
                    </td>

                    {/* Particulars */}
                    <td className="py-3 px-4 font-medium text-ink">
                      <div>
                        <span>{row.particulars}</span>
                        {row.refNo && (
                          <span className="text-[11px] text-ink-light ml-1.5 font-mono">
                            ({row.refNo})
                          </span>
                        )}
                      </div>

                      {/* Status Tag for Bill rows */}
                      {row.type === 'bill' && (
                        <div className="mt-1 flex items-center gap-1.5">
                          {row.status === 'paid' ? (
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 border border-emerald-200">
                              ✓ Paid
                            </span>
                          ) : row.status === 'partial' ? (
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-bold uppercase bg-amber-100 text-amber-800 border border-amber-200">
                              Partially Paid (Paid: Rs. {Number(row.paidAmount || 0).toLocaleString('en-PK')} • Rem: Rs. {Number(row.remainingAmount || 0).toLocaleString('en-PK')})
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-bold uppercase bg-red-100 text-red-800 border border-red-200">
                              Unpaid
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Debit */}
                    <td className="py-3 px-4 text-right tabular-nums font-bold text-ink whitespace-nowrap text-xs sm:text-sm">
                      {row.debit > 0 ? `Rs. ${Number(row.debit).toLocaleString('en-PK')}` : "—"}
                    </td>

                    {/* Credit */}
                    <td className="py-3 px-4 text-right tabular-nums font-bold text-cleared whitespace-nowrap text-xs sm:text-sm">
                      {row.credit > 0 ? `Rs. ${Number(row.credit).toLocaleString('en-PK')}` : "—"}
                    </td>

                    {/* Running Baqaya */}
                    <td className="py-3 px-4 text-right tabular-nums font-bold whitespace-nowrap text-xs sm:text-sm">
                      <span className={
                        row.runningBalance > 0 
                          ? 'text-baqaya' 
                          : (row.runningBalance < 0 ? 'text-advance' : 'text-cleared')
                      }>
                        Rs. {Number(Math.abs(row.runningBalance)).toLocaleString('en-PK')}
                        {row.runningBalance < 0 && ' (Adv)'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {/* Table Footer Totals */}
            <tfoot>
              <tr className="bg-workspace font-bold border-t-2 border-ink text-ink text-xs">
                <td colSpan="4" className="py-3 px-4 uppercase text-right tracking-wider">
                  TOTALS & NET BAQAYA:
                </td>
                <td className="py-3 px-4 text-right text-xs sm:text-sm text-ink tabular-nums whitespace-nowrap font-bold">
                  Rs. {Number(totalDebit).toLocaleString('en-PK')}
                </td>
                <td className="py-3 px-4 text-right text-xs sm:text-sm text-cleared tabular-nums whitespace-nowrap font-bold">
                  Rs. {Number(totalCredit).toLocaleString('en-PK')}
                </td>
                <td className="py-3 px-4 text-right text-xs sm:text-sm tabular-nums whitespace-nowrap font-bold">
                  <span className={
                    finalBaqaya > 0 ? 'text-baqaya' : (finalBaqaya < 0 ? 'text-advance' : 'text-cleared')
                  }>
                    Rs. {Number(Math.abs(finalBaqaya)).toLocaleString('en-PK')}
                    {finalBaqaya < 0 && ' (Adv)'}
                  </span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
