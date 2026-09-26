import React from 'react';
import { ArrowLeft, Plus, ExternalLink, Paperclip, Printer, Download, FileText, AlertCircle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { translations } from '../i18n/translations';
import { exportSiteExpensesToExcel } from '../utils/excelExport';

// ERP Status Badge Helper
function StatusBadge({ status, isOverpaid }) {
  if (isOverpaid) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 border border-purple-200 text-purple-700 whitespace-nowrap">
        <AlertCircle className="w-3 h-3" />
        Overpaid
      </span>
    );
  }
  if (status === 'paid') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 border border-emerald-200 text-cleared whitespace-nowrap">
        <CheckCircle2 className="w-3 h-3" />
        Paid
      </span>
    );
  }
  if (status === 'partial') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 border border-amber-200 text-amber-700 whitespace-nowrap">
        <Clock className="w-3 h-3" />
        Partial
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 border border-red-200 text-baqaya whitespace-nowrap">
      <XCircle className="w-3 h-3" />
      Unpaid
    </span>
  );
}

export default function CategoryLedgerView({
  ledgerData,
  onBack,
  onOpenPartyKhata,
  onOpenNewExpense,
  onOpenClearPayment,
  onOpenVoucher,
  highlightExpenseId = null,
  lang = 'en',
  currentUser
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';

  if (!ledgerData || !ledgerData.site) return null;

  const {
    site,
    category,
    totalCategoryCost,
    categoryPaidAmount,
    categoryPendingPayment,
    unallocatedAmount,
    expenses
  } = ledgerData;

  const footerTotalCost    = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const footerTotalPaid    = expenses.reduce((s, e) => s + (e.rowPaid    || 0), 0);
  const footerTotalPending = expenses.reduce((s, e) => s + (e.rowPending || 0), 0);

  const fmt = (n) => Number(n || 0).toLocaleString('en-PK');

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-ink bg-surface border border-erp-border rounded-md hover:bg-concrete transition-colors shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isUrdu ? `back ${site.name}` : `Back to Categories (${site.name})`}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportSiteExpensesToExcel(site, expenses)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface text-ink border border-erp-border hover:bg-concrete text-xs font-semibold rounded-md shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-ink-light" />
            <span>Export Excel</span>
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface text-ink border border-erp-border hover:bg-concrete text-xs font-semibold rounded-md shadow-xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-ink-light" />
            <span>{t.printReport}</span>
          </button>
          {currentUser?.role === 'admin' && (
            <button
              onClick={() => onOpenNewExpense(site.id, category)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-registry text-white hover:bg-registry-hover text-xs font-bold rounded-md shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isUrdu ? `new ${category}` : `+ Add ${category} Expense`}</span>
            </button>
          )}
        </div>
      </div>

      {/* Category Header KPI Card */}
      <div className="bg-surface p-5 sm:p-6 rounded-erp border border-erp-border shadow-erp">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-registry bg-registry-light px-2 py-0.5 rounded border border-registry-border">
            {site.name}
          </span>
          <span className="text-xs text-ink-muted">Category Ledger</span>
        </div>
        <h1 className={`text-xl sm:text-2xl font-bold text-ink tracking-tight mb-1 ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
          {category} Ledger
        </h1>
        <p className="text-xs text-ink-muted mb-5">
          All {category} supplies and transactions for this site across all vendors
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-workspace p-4 rounded-md border border-erp-border">
            <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-ink-light block mb-1">Total Cost</span>
            <div className="text-xl sm:text-2xl font-bold text-ink tabular-nums tracking-tight">Rs. {fmt(totalCategoryCost)}</div>
            <span className="text-[10px] text-ink-muted">{expenses.length} {expenses.length === 1 ? 'entry' : 'entries'} recorded</span>
          </div>

          <div className="bg-emerald-50/70 p-4 rounded-md border border-emerald-200">
            <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-cleared block mb-1">Paid Amount</span>
            <div className="text-xl sm:text-2xl font-bold text-cleared tabular-nums tracking-tight">Rs. {fmt(categoryPaidAmount)}</div>
            <span className="text-[10px] text-cleared opacity-80">Cleared against {category} expenses</span>
          </div>

          <div className={`p-4 rounded-md border ${categoryPendingPayment > 0 ? 'bg-red-50/70 border-red-200' : 'bg-workspace border-erp-border'}`}>
            <span className={`text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider block mb-1 ${categoryPendingPayment > 0 ? 'text-baqaya' : 'text-ink-light'}`}>
              Pending Payment
            </span>
            <div className={`text-xl sm:text-2xl font-bold tabular-nums tracking-tight ${categoryPendingPayment > 0 ? 'text-baqaya' : 'text-ink'}`}>
              Rs. {fmt(categoryPendingPayment)}
            </div>
            <span className={`text-[10px] ${categoryPendingPayment > 0 ? 'text-baqaya opacity-80' : 'text-ink-muted'}`}>
              {categoryPendingPayment === 0 ? 'Fully settled' : 'Still outstanding / Baqaya'}
            </span>
          </div>
        </div>
      </div>

      {/* Transactions Table Container */}
      <div className="bg-surface rounded-erp border border-erp-border overflow-hidden shadow-erp">
        <div className="px-4 py-2.5 bg-erp-cardHeader border-b border-erp-border flex items-center justify-between text-xs font-bold text-ink">
          <span>{category.toUpperCase()} TRANSACTIONS REGISTER</span>
          <span className="text-[11px] text-ink-muted font-semibold">
            Clear payments directly against specific site expenses
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-erp-cardHeader text-ink border-b border-erp-border font-semibold text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4 w-28">Date</th>
                <th className="py-3 px-4">Party / Vendor</th>
                <th className="py-3 px-4">Particulars and Description</th>
                <th className="py-3 px-4 text-center">Qty / Measure</th>
                <th className="py-3 px-4 text-center">Vehicle #</th>
                <th className="py-3 px-4 text-center">Document</th>
                <th className="py-3 px-4 text-right w-32">Bill Amount</th>
                <th className="py-3 px-4 text-right w-28">Paid</th>
                <th className="py-3 px-4 text-right w-32">Pending</th>
                <th className="py-3 px-4 text-center w-40">Status / Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-erp-border">
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan="10" className="py-8 text-center text-ink-muted italic">
                    No transactions recorded for {category} yet.
                  </td>
                </tr>
              ) : (
                expenses.map((exp) => {
                  const partyName = exp.party || exp.accountName || 'Vendor';
                  const isHighlighted = highlightExpenseId && exp.id === highlightExpenseId;
                  return (
                    <tr
                      key={exp.id}
                      className={`transition-colors ${isHighlighted ? 'bg-amber-50/80 border-l-4 border-l-amber-500 font-semibold' : 'hover:bg-workspace'}`}
                    >
                      <td className="py-3 px-4 font-semibold text-ink whitespace-nowrap tabular-nums">{exp.date}</td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-bold text-ink">{partyName}</div>
                        {exp.billNo && (
                          <span className="text-[10px] text-ink-light font-mono block">Bill: {exp.billNo}</span>
                        )}
                      </td>

                      <td className="py-3 px-4 font-medium text-ink max-w-xs">
                        <div>{exp.particulars}</div>
                        {exp.remarks && <div className="text-[10px] text-ink-light italic">{exp.remarks}</div>}
                      </td>

                      <td className="py-3 px-4 text-center tabular-nums font-semibold text-ink whitespace-nowrap">
                        {exp.quantity ? (
                          <div>
                            <div>{exp.quantity} {exp.unit || ''}</div>
                            {exp.unitRate && (
                              <div className="text-[10px] text-ink-light">@ Rs. {fmt(exp.unitRate)}</div>
                            )}
                          </div>
                        ) : '---'}
                      </td>

                      <td className="py-3 px-4 text-center font-mono text-[11px] text-ink-muted whitespace-nowrap">
                        {exp.vehicleNo || '---'}
                      </td>

                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        {exp.document ? (
                          <span
                            onClick={() => onOpenVoucher(exp.id)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-bold cursor-pointer hover:bg-blue-100 transition-colors"
                            title={`Attached: ${exp.document.name}`}
                          >
                            <Paperclip className="w-3 h-3" />
                            <span className="truncate max-w-[90px]">{exp.document.name}</span>
                          </span>
                        ) : (
                          <button
                            onClick={() => onOpenVoucher(exp.id)}
                            className="text-[11px] text-ink-light hover:text-ink flex items-center justify-center gap-1 mx-auto"
                          >
                            <FileText className="w-3 h-3" />
                            <span>Voucher</span>
                          </button>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right font-bold text-ink tabular-nums text-xs sm:text-sm whitespace-nowrap">
                        Rs. {fmt(exp.amount)}
                      </td>

                      <td className="py-3 px-4 text-right font-bold tabular-nums text-xs sm:text-sm whitespace-nowrap">
                        {exp.rowPaid > 0
                          ? <span className="text-cleared">Rs. {fmt(exp.rowPaid)}</span>
                          : <span className="text-ink-muted">---</span>
                        }
                      </td>

                      <td className="py-3 px-4 text-right font-bold tabular-nums text-xs sm:text-sm whitespace-nowrap">
                        {exp.rowStatus === 'paid'
                          ? <span className="text-ink-muted">---</span>
                          : <span className="text-baqaya">Rs. {fmt(exp.rowPending)}</span>
                        }
                      </td>

                      <td className="py-3 px-4 text-center">
                        <div className="flex flex-col items-center gap-1.5">
                          <StatusBadge status={exp.rowStatus} isOverpaid={exp.isOverpaid} />
                          {currentUser?.role === 'admin' && exp.rowPending > 0.01 && (
                            <button
                              onClick={() => onOpenClearPayment && onOpenClearPayment(exp)}
                              className="px-2.5 py-1 bg-cleared text-white hover:bg-emerald-700 rounded text-[11px] font-bold shadow-xs transition-colors whitespace-nowrap"
                            >
                              Clear Payment
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>

            <tfoot>
              <tr className="bg-workspace font-bold border-t-2 border-ink text-ink text-xs">
                <td colSpan="6" className="py-3 px-4 uppercase text-right tracking-wider">
                  TOTAL {category.toUpperCase()} EXPENDITURE:
                </td>
                <td className="py-3 px-4 text-right text-xs sm:text-sm text-ink tabular-nums whitespace-nowrap font-bold">
                  Rs. {fmt(footerTotalCost)}
                </td>
                <td className="py-3 px-4 text-right text-xs sm:text-sm text-cleared tabular-nums whitespace-nowrap font-bold">
                  Rs. {fmt(footerTotalPaid)}
                </td>
                <td className="py-3 px-4 text-right text-xs sm:text-sm text-baqaya tabular-nums whitespace-nowrap font-bold">
                  {footerTotalPending > 0 ? `Rs. ${fmt(footerTotalPending)}` : '---'}
                </td>
                <td className="py-3 px-4" />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}