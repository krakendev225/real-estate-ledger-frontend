import React from 'react';
import ReportLayout from './ReportLayout';

export default function SupplierLedgerReport({ data, dateRange }) {
  if (!data || !data.supplier) {
    return (
      <ReportLayout title="SUPPLIER LEDGER REPORT" subtitle="Supplier expense, payment and outstanding statement">
        <div className="p-8 text-center text-slate-500 text-xs italic bg-slate-50 border border-slate-200">
          No supplier selected or no data available.
        </div>
      </ReportLayout>
    );
  }

  const { supplier, kpis, ledger = [] } = data;

  const metadata = [
    { label: 'Supplier', value: `${supplier.name} (${supplier.category})` },
    { label: 'Reporting Period', value: dateRange?.from && dateRange?.to ? `${dateRange.from} – ${dateRange.to}` : 'All Time' },
    { label: 'Account Status', value: supplier.status || 'Active' },
    { label: 'Generated', value: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) }
  ];

  const kpiCards = [
    { label: 'TOTAL PURCHASES', value: kpis.totalPurchases },
    { label: 'TOTAL PAID', value: kpis.totalPaid, color: 'emerald' },
    { label: 'OUTSTANDING', value: kpis.outstanding, color: 'red' }
  ];

  return (
    <ReportLayout title="SUPPLIER LEDGER REPORT" subtitle="Supplier expense, payment and outstanding statement" metadata={metadata} kpis={kpiCards} pageNumber={6}>
      <div>
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1 mb-2">
          SUPPLIER LEDGER
        </h3>
        <table className="w-full text-xs text-left border-collapse border border-slate-200">
          <thead>
            <tr className="bg-slate-900 text-white text-[10px] uppercase font-bold tracking-wider">
              <th className="py-2 px-2.5">Date</th>
              <th className="py-2 px-2.5">Entry</th>
              <th className="py-2 px-2.5">Reference</th>
              <th className="py-2 px-2.5 text-right">Debit</th>
              <th className="py-2 px-2.5 text-right">Credit</th>
              <th className="py-2 px-2.5 text-right">Balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {ledger.length > 0 ? (
              ledger.map((row, idx) => (
                <tr key={row.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="py-2 px-2.5 font-medium whitespace-nowrap text-slate-700">{row.date}</td>
                  <td className="py-2 px-2.5 font-semibold text-slate-900">{row.entry}</td>
                  <td className="py-2 px-2.5 font-mono text-slate-700">{row.reference}</td>
                  <td className="py-2 px-2.5 text-right font-mono text-slate-900">
                    {row.debit > 0 ? `Rs. ${row.debit.toLocaleString()}` : '—'}
                  </td>
                  <td className="py-2 px-2.5 text-right font-mono text-emerald-700 font-medium">
                    {row.credit > 0 ? `Rs. ${row.credit.toLocaleString()}` : '—'}
                  </td>
                  <td className="py-2 px-2.5 text-right font-mono font-bold text-slate-900">
                    Rs. {row.balance.toLocaleString()}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="py-4 text-center text-slate-400 text-xs italic">
                  No ledger entries found for the selected supplier and period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <p className="text-[11px] text-slate-500 italic mt-3">
          Supplier ledger remains independent from Project Site expense clearance.
        </p>
      </div>
    </ReportLayout>
  );
}
