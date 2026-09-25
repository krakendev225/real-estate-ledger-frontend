import React from 'react';
import ReportLayout from './ReportLayout';

export default function PaymentsReport({ data, dateRange }) {
  if (!data) {
    return (
      <ReportLayout title="PAYMENTS REPORT" subtitle="Central register of actual financial disbursements and receipts">
        <div className="p-8 text-center text-slate-500 text-xs italic bg-slate-50 border border-slate-200">
          No payment data available.
        </div>
      </ReportLayout>
    );
  }

  const { kpis = {}, paymentRegister = [] } = data;

  const metadata = [
    { label: 'Reporting Period', value: dateRange?.from && dateRange?.to ? `${dateRange.from} – ${dateRange.to}` : 'All Time' },
    { label: 'Payment Count', value: String(kpis.count || 0) },
    { label: 'Prepared For', value: 'Management' },
    { label: 'Generated', value: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) }
  ];

  const kpiCards = [
    { label: 'TOTAL OUTGOING', value: kpis.totalOutgoing, color: 'red' },
    { label: 'TOTAL INCOMING', value: kpis.totalIncoming, color: 'emerald' },
    { label: 'NET MOVEMENT', value: kpis.netMovement, color: kpis.netMovement >= 0 ? 'emerald' : 'red' }
  ];

  return (
    <ReportLayout title="PAYMENTS REPORT" subtitle="Central register of actual financial disbursements and receipts" metadata={metadata} kpis={kpiCards} pageNumber={7}>
      <div>
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1 mb-2">
          PAYMENT REGISTER
        </h3>
        <table className="w-full text-xs text-left border-collapse border border-slate-200">
          <thead>
            <tr className="bg-slate-900 text-white text-[10px] uppercase font-bold tracking-wider">
              <th className="py-2 px-2.5">Date</th>
              <th className="py-2 px-2.5">Ref.</th>
              <th className="py-2 px-2.5">Context</th>
              <th className="py-2 px-2.5">Method</th>
              <th className="py-2 px-2.5">Party / Entity</th>
              <th className="py-2 px-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {paymentRegister.length > 0 ? (
              paymentRegister.map((row, idx) => (
                <tr key={row.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="py-2 px-2.5 font-medium whitespace-nowrap text-slate-700">{row.date}</td>
                  <td className="py-2 px-2.5 font-mono font-bold text-slate-900">{row.ref}</td>
                  <td className="py-2 px-2.5 font-semibold text-slate-800">{row.context}</td>
                  <td className="py-2 px-2.5 text-slate-700">{row.method}</td>
                  <td className="py-2 px-2.5 text-slate-900 font-medium">{row.party}</td>
                  <td className={`py-2 px-2.5 text-right font-mono font-bold ${row.isIncoming ? 'text-emerald-700' : 'text-slate-900'}`}>
                    {row.isIncoming ? `+ Rs. ${row.amount.toLocaleString()}` : `Rs. ${row.amount.toLocaleString()}`}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="py-4 text-center text-slate-400 text-xs italic">
                  No payment records found for the selected period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <p className="text-[11px] text-slate-500 italic mt-3">
          Future payroll obligations are not included as actual payments.
        </p>
      </div>
    </ReportLayout>
  );
}
