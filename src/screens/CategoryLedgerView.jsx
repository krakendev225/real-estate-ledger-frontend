import React from 'react';
import { ArrowLeft, Plus, ExternalLink, Paperclip, Printer, FileText, AlertCircle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { translations } from '../i18n/translations';

// Status badge helper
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
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 border border-emerald-200 text-emerald-700 whitespace-nowrap">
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
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 border border-red-200 text-red-700 whitespace-nowrap">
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
  onOpenVoucher,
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
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-ink bg-surface border border-[#CBD0D3] rounded hover:bg-concrete transition-colors shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isUrdu ? `back ${site.name}` : `Back to Categories (${site.name})`}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface text-ink border border-[#CBD0D3] hover:bg-concrete text-xs font-semibold rounded shadow-xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-ink-light" />
            <span>{t.printReport}</span>
          </button>
          {currentUser?.role === 'admin' && (
            <button
              onClick={() => onOpenNewExpense(site.id, category)}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-registry text-white hover:bg-registry-hover text-xs font-bold rounded shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{isUrdu ? `new ${category}` : `+ Add ${category} Expense`}</span>
            </button>
          )}
        </div>
      </div>

      {/* Category Header - 3 Metric Balance */}
      <div className="bg-surface p-5 sm:p-6 rounded-md border border-[#CBD0D3] shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-registry bg-registry-light px-2 py-0.5 rounded border border-registry-border">
            {site.name}
          </span>
          <span className="text-xs text-ink-muted">Category Ledger</span>
        </div>
        <h1 className={`text-2xl sm:text-3xl font-black text-ink tracking-tight mb-1 ${isUrdu ? 'urdu-font text-3xl' : ''}`}>
          {category} Ledger
        </h1>
        <p className="text-xs text-ink-muted mb-5">
          All {category} supplies and transactions for this site across all vendors
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-concrete/60 p-4 rounded border border-[#DCE0D9]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-light block mb-1">Total Cost</span>
            <div className="text-2xl font-black text-ink tabular-nums tracking-tight">Rs. {fmt(totalCategoryCost)}</div>
            <span className="text-[10px] text-ink-muted">{expenses.length} {expenses.length === 1 ? 'delivery' : 'deliveries'} recorded</span>
          </div>

          <div className="bg-emerald-50 p-4 rounded border border-emerald-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block mb-1">Paid Amount</span>
            <div className="text-2xl font-black text-emerald-700 tabular-nums tracking-tight">Rs. {fmt(categoryPaidAmount)}</div>
            <span className="text-[10px] text-emerald-600 opacity-80">Cleared against {category} bills</span>
          </div>

          <div className={`p-4 rounded border ${categoryPendingPayment > 0 ? 'bg-red-50 border-red-200' : 'bg-concrete/60 border-[#DCE0D9]'}`}>
            <span className={`text-[11px] font-bold uppercase tracking-wider block mb-1 ${categoryPendingPayment > 0 ? 'text-red-700' : 'text-ink-light'}`}>
              Pending Payment
            </span>
            <div className={`text-2xl font-black tabular-nums tracking-tight ${categoryPendingPayment > 0 ? 'text-red-700' : 'text-ink'}`}>
              Rs. {fmt(categoryPendingPayment)}
            </div>
            <span className={`text-[10px] ${categoryPendingPayment > 0 ? 'text-red-600 opacity-80' : 'text-ink-muted'}`}>
              {categoryPendingPayment === 0 ? 'Fully settled' : 'Still outstanding / Baqaya'}
            </span>
          </div>
        </div>
      </div>

      {/* Unallocated Advance Banner */}
      {unallocatedAmount > 0 && (
        <div className="flex items-start gap-3 px-4 py-3 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <div>
            <span className="font-bold">Rs. {fmt(unallocatedAmount)} recorded as advance / general payment</span>
            {' '}in this category - not linked to a specific bill row. The category totals above are correct;
            individual rows may show higher pending amounts until payments are tagged to specific bills.
          </div>
        </div>
      )}

      {/* Transactions Table */}
      <div className="bg-surface rounded-md border border-[#CBD0D3] overflow-hidden shadow-xs">
        <div className="px-4 py-2.5 bg-concrete/70 border-b border-[#CBD0D3] flex items-center justify-between text-xs font-bold text-ink">
          <span>{category.toUpperCase()} TRANSACTIONS REGISTER</span>
          <span className="text-[11px] text-registry font-semibold italic">
            Click supplier name to open their Party Khata
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#FAFBF9] text-ink border-b border-[#D7D9D3] font-bold text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4 w-28">Date</th>
                <th className="py-3 px-4">Supplier / Party (Khata)</th>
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
            <tbody className="divide-y divide-[#EAECE6]">
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan="10" className="py-8 text-center text-ink-muted italic">
                    No transactions recorded for {category} yet.
                  </td>
                </tr>
              ) : (
                expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-concrete/40 transition-colors">
                    <td className="py-3 px-4 font-semibold text-ink whitespace-nowrap tabular-nums">{exp.date}</td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        onClick={() => onOpenPartyKhata(exp.accountId)}
                        className="text-left font-bold text-registry hover:underline flex items-center gap-1 group/btn"
                        title={`Open ${exp.accountName} Khata`}
                      >
                        <span>{exp.accountName}</span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover/btn:opacity-100" />
                      </button>
                      {exp.billNo && (
                        <span className="text-[10px] text-ink-light font-mono block">Bill: {exp.billNo}</span>
                      )}
                    </td>

                    <td className="py-3 px-4 font-medium text-ink max-w-xs">
                      <div>{exp.particulars}</div>
                      {exp.remarks && <div className="text-[10px] text-ink-light italic">{exp.remarks}</div>}
                    </td>

                    <td className="py-3 px-4 text-center tabular-nums font-semibold text-ink whitespace-nowrap">
                      {exp.quantity ? `${exp.quantity} ${exp.unit || ''}`.trim() : '---'}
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

                    <td className="py-3 px-4 text-right font-black text-ink tabular-nums text-sm whitespace-nowrap">
                      Rs. {fmt(exp.amount)}
                    </td>

                    <td className="py-3 px-4 text-right font-bold tabular-nums text-sm whitespace-nowrap">
                      {exp.rowPaid > 0
                        ? <span className="text-emerald-700">Rs. {fmt(exp.rowPaid)}</span>
                        : <span className="text-ink-muted">---</span>
                      }
                    </td>

                    <td className="py-3 px-4 text-right font-bold tabular-nums text-sm whitespace-nowrap">
                      {exp.rowStatus === 'paid'
                        ? <span className="text-ink-muted">---</span>
                        : <span className="text-red-700">Rs. {fmt(exp.rowPending)}</span>
                      }
                    </td>

                    <td className="py-3 px-4 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <StatusBadge status={exp.rowStatus} isOverpaid={exp.isOverpaid} />
                        {currentUser?.role === 'admin' && (exp.rowStatus === 'unpaid' || exp.rowStatus === 'partial') && (
                          <button
                            onClick={() => onOpenPartyKhata(exp.accountId)}
                            className="text-[10px] text-registry hover:underline font-semibold whitespace-nowrap"
                            title={`Open ${exp.accountName} Khata to record payment`}
                          >
                            Settle in Khata
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>

            <tfoot>
              <tr className="bg-concrete/70 font-bold border-t-2 border-ink text-ink text-xs">
                <td colSpan="6" className="py-3 px-4 uppercase text-right tracking-wider">
                  TOTAL {category.toUpperCase()} EXPENDITURE:
                </td>
                <td className="py-3 px-4 text-right text-sm text-ink tabular-nums whitespace-nowrap">
                  Rs. {fmt(footerTotalCost)}
                </td>
                <td className="py-3 px-4 text-right text-sm text-emerald-700 tabular-nums whitespace-nowrap">
                  Rs. {fmt(footerTotalPaid)}
                </td>
                <td className="py-3 px-4 text-right text-sm text-red-700 tabular-nums whitespace-nowrap">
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