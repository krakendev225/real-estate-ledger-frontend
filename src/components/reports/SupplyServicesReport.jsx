import React from 'react';
import ReportLayout from './ReportLayout';

export default function SupplyServicesReport({ data, dateRange }) {
  if (!data || !data.project) {
    return (
      <ReportLayout title="SUPPLY AND SERVICES REPORT" subtitle="Billing and receipt statement">
        <div className="p-8 text-center text-slate-500 text-xs italic bg-slate-50 border border-slate-200">
          No Supply and Services project selected or no data available.
        </div>
      </ReportLayout>
    );
  }

  const { project, kpis, entries = [], receiptHistory = [] } = data;

  const metadata = [
    { label: 'Project / Entity', value: project.name },
    { label: 'Reporting Period', value: dateRange?.from && dateRange?.to ? `${dateRange.from} – ${dateRange.to}` : 'All Time' },
    { label: 'Status', value: project.status || 'Active' },
    { label: 'Generated', value: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) }
  ];

  const kpiCards = [
    { label: 'TOTAL BILLED', value: kpis.totalBilled },
    { label: 'TOTAL RECEIVED', value: kpis.totalReceived, color: 'emerald' },
    { label: 'PENDING RECEIPT', value: kpis.pendingReceipt, color: 'red' }
  ];

  return (
    <ReportLayout title="SUPPLY AND SERVICES REPORT" subtitle="Billing and receipt statement" metadata={metadata} kpis={kpiCards} pageNumber={3}>
      {/* SECTION 1: SUPPLY / SERVICE ENTRIES */}
      <div>
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1 mb-2">
          SUPPLY / SERVICE ENTRIES
        </h3>
        <table className="w-full text-xs text-left border-collapse border border-slate-200">
          <thead>
            <tr className="bg-slate-900 text-white text-[10px] uppercase font-bold tracking-wider">
              <th className="py-2 px-2.5">Date</th>
              <th className="py-2 px-2.5">Description</th>
              <th className="py-2 px-2.5 text-center">Qty</th>
              <th className="py-2 px-2.5 text-center">Unit</th>
              <th className="py-2 px-2.5 text-right">Rate</th>
              <th className="py-2 px-2.5 text-right">Billed</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {entries.length > 0 ? (
              entries.map((row, idx) => (
                <tr key={row.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="py-2 px-2.5 font-medium whitespace-nowrap text-slate-700">{row.date}</td>
                  <td className="py-2 px-2.5 font-semibold text-slate-900">{row.description}</td>
                  <td className="py-2 px-2.5 text-center font-mono">{row.quantity}</td>
                  <td className="py-2 px-2.5 text-center text-slate-600">{row.unit}</td>
                  <td className="py-2 px-2.5 text-right font-mono text-slate-700">Rs. {row.unitRate.toLocaleString()}</td>
                  <td className="py-2 px-2.5 text-right font-mono font-bold text-slate-900">Rs. {row.billed.toLocaleString()}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="py-4 text-center text-slate-400 text-xs italic">
                  No supply or service entries found for the selected period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* SECTION 2: RECEIPT HISTORY */}
      <div className="pt-2">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1 mb-2">
          RECEIPT HISTORY
        </h3>
        <table className="w-full text-xs text-left border-collapse border border-slate-200">
          <thead>
            <tr className="bg-slate-900 text-white text-[10px] uppercase font-bold tracking-wider">
              <th className="py-2 px-2.5">Date</th>
              <th className="py-2 px-2.5">Receipt Ref.</th>
              <th className="py-2 px-2.5">Method</th>
              <th className="py-2 px-2.5">Bank</th>
              <th className="py-2 px-2.5 text-right">Received</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {receiptHistory.length > 0 ? (
              receiptHistory.map((row, idx) => (
                <tr key={row.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="py-2 px-2.5 font-medium whitespace-nowrap text-slate-700">{row.date}</td>
                  <td className="py-2 px-2.5 font-mono font-bold text-slate-900">{row.receiptRef}</td>
                  <td className="py-2 px-2.5 font-medium text-slate-700">{row.method}</td>
                  <td className="py-2 px-2.5 text-slate-700">{row.bankAccount}</td>
                  <td className="py-2 px-2.5 text-right font-mono font-bold text-emerald-700">Rs. {row.received.toLocaleString()}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="py-4 text-center text-slate-400 text-xs italic">
                  No receipt history found for the selected period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </ReportLayout>
  );
}
