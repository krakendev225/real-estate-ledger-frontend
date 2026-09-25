import React from 'react';
import ReportLayout from './ReportLayout';

export default function ProjectSiteReport({ data, dateRange }) {
  if (!data || !data.site) {
    return (
      <ReportLayout title="PROJECT SITE REPORT" subtitle="Detailed project-site cost and payment statement">
        <div className="p-8 text-center text-slate-500 text-xs italic bg-slate-50 border border-slate-200">
          No project site selected or no data available.
        </div>
      </ReportLayout>
    );
  }

  const { site, kpis, entryLedger = [], paymentHistory = [] } = data;

  const metadata = [
    { label: 'Project Site', value: site.name },
    { label: 'Reporting Period', value: dateRange?.from && dateRange?.to ? `${dateRange.from} – ${dateRange.to}` : 'All Time' },
    { label: 'Prepared For', value: 'Management' },
    { label: 'Generated', value: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) }
  ];

  const kpiCards = [
    { label: 'TOTAL COST', value: kpis.totalCost },
    { label: 'PAID AMOUNT', value: kpis.paidAmount, color: 'emerald' },
    { label: 'PENDING PAYMENT', value: kpis.pendingPayment, color: 'red' }
  ];

  return (
    <ReportLayout title="PROJECT SITE REPORT" subtitle="Detailed project-site cost and payment statement" metadata={metadata} kpis={kpiCards} pageNumber={2}>
      {/* SECTION 1: ENTRY LEDGER */}
      <div>
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1 mb-2">
          ENTRY LEDGER
        </h3>
        <table className="w-full text-xs text-left border-collapse border border-slate-200">
          <thead>
            <tr className="bg-slate-900 text-white text-[10px] uppercase font-bold tracking-wider">
              <th className="py-2 px-2.5">Date</th>
              <th className="py-2 px-2.5">Description</th>
              <th className="py-2 px-2.5">Party / Vendor</th>
              <th className="py-2 px-2.5 text-right">Total</th>
              <th className="py-2 px-2.5 text-right">Paid</th>
              <th className="py-2 px-2.5 text-right">Pending</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {entryLedger.length > 0 ? (
              entryLedger.map((row, idx) => (
                <tr key={row.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="py-2 px-2.5 font-medium whitespace-nowrap text-slate-700">{row.date}</td>
                  <td className="py-2 px-2.5 font-semibold text-slate-900">{row.description}</td>
                  <td className="py-2 px-2.5 text-slate-700">{row.party}</td>
                  <td className="py-2 px-2.5 text-right font-mono font-medium">Rs. {row.total.toLocaleString()}</td>
                  <td className="py-2 px-2.5 text-right font-mono font-medium text-emerald-700">Rs. {row.paid.toLocaleString()}</td>
                  <td className="py-2 px-2.5 text-right font-mono font-bold text-red-700">Rs. {row.pending.toLocaleString()}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="py-4 text-center text-slate-400 text-xs italic">
                  No site entry ledger records found for the selected period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* SECTION 2: PAYMENT HISTORY */}
      <div className="pt-2">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1 mb-2">
          PAYMENT HISTORY
        </h3>
        <table className="w-full text-xs text-left border-collapse border border-slate-200">
          <thead>
            <tr className="bg-slate-900 text-white text-[10px] uppercase font-bold tracking-wider">
              <th className="py-2 px-2.5">Date</th>
              <th className="py-2 px-2.5">Payment Ref.</th>
              <th className="py-2 px-2.5">Method</th>
              <th className="py-2 px-2.5">Bank / Account</th>
              <th className="py-2 px-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {paymentHistory.length > 0 ? (
              paymentHistory.map((row, idx) => (
                <tr key={row.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="py-2 px-2.5 font-medium whitespace-nowrap text-slate-700">{row.date}</td>
                  <td className="py-2 px-2.5 font-mono font-bold text-slate-900">{row.paymentRef}</td>
                  <td className="py-2 px-2.5 font-medium text-slate-700">{row.method}</td>
                  <td className="py-2 px-2.5 text-slate-700">{row.bankAccount}</td>
                  <td className="py-2 px-2.5 text-right font-mono font-bold text-slate-900">Rs. {row.amount.toLocaleString()}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="py-4 text-center text-slate-400 text-xs italic">
                  No site payment history records found for the selected period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </ReportLayout>
  );
}
