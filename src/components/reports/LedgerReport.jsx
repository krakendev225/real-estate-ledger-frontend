import React from 'react';
import ReportLayout from './ReportLayout';

export default function LedgerReport({ data, dateRange }) {
  if (!data || !data.account) {
    return (
      <ReportLayout title="STANDALONE LEDGER REPORT" subtitle="Generic ledger account transaction statement and running balance">
        <div className="p-8 text-center text-slate-500 text-xs italic bg-slate-50 border border-slate-200">
          No ledger account selected or no data available.
        </div>
      </ReportLayout>
    );
  }

  const { account, periodOpeningBalance = 0, periodOpeningBalanceDirection = 'payable', periodTransactions = [], kpis = {} } = data;

  const metadata = [
    { label: 'Ledger Account', value: `${account.name} (${account.accountType.toUpperCase()})` },
    { label: 'Reporting Period', value: dateRange?.from && dateRange?.to ? `${dateRange.from} – ${dateRange.to}` : (dateRange?.from ? `From ${dateRange.from}` : 'All Time') },
    { label: 'Starting Balance', value: `Rs. ${periodOpeningBalance.toLocaleString()} (${periodOpeningBalanceDirection.toUpperCase()})` },
    { label: 'Generated', value: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) }
  ];

  const kpiCards = [
    { label: 'PERIOD PAYMENT IN', value: kpis.totalIn || 0, color: 'emerald' },
    { label: 'PERIOD PAYMENT OUT', value: kpis.totalOut || 0, color: 'amber' },
    { label: 'ENDING BALANCE', value: kpis.endingBalance || 0, color: kpis.endingBalanceDirection === 'receivable' ? 'emerald' : 'red' }
  ];

  const isOpPayable = periodOpeningBalanceDirection === 'payable';

  return (
    <ReportLayout title="STANDALONE LEDGER REPORT" subtitle="Generic ledger account transaction statement and running balance" metadata={metadata} kpis={kpiCards} pageNumber={9}>
      <div>
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1 mb-2">
          TRANSACTION HISTORY — {account.name.toUpperCase()}
        </h3>
        <table className="w-full text-xs text-left border-collapse border border-slate-200">
          <thead>
            <tr className="bg-slate-900 text-white text-[10px] uppercase font-bold tracking-wider">
              <th className="py-2 px-2.5">Date</th>
              <th className="py-2 px-2.5">Particulars / Description</th>
              <th className="py-2 px-2.5">Ref No.</th>
              <th className="py-2 px-2.5 text-right">Payment In</th>
              <th className="py-2 px-2.5 text-right">Payment Out</th>
              <th className="py-2 px-2.5 text-right">Running Balance</th>
              <th className="py-2 px-2.5 text-right">Receivable</th>
              <th className="py-2 px-2.5 text-right">Payable</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {/* Opening Balance Row */}
            <tr className="bg-slate-100/80 font-semibold border-b border-slate-300">
              <td className="py-2 px-2.5 whitespace-nowrap text-slate-600 italic">
                {dateRange?.from ? `As of ${dateRange.from}` : 'Account Opening'}
              </td>
              <td className="py-2 px-2.5 text-slate-900">Period Opening Balance</td>
              <td className="py-2 px-2.5 font-mono text-slate-500">—</td>
              <td className="py-2 px-2.5 text-right font-mono text-slate-500">—</td>
              <td className="py-2 px-2.5 text-right font-mono text-slate-500">—</td>
              <td className="py-2 px-2.5 text-right font-mono font-bold text-slate-900">
                Rs. {periodOpeningBalance.toLocaleString()}
              </td>
              <td className="py-2 px-2.5 text-right font-mono font-semibold text-emerald-700">
                {!isOpPayable && periodOpeningBalance > 0 ? `Rs. ${periodOpeningBalance.toLocaleString()}` : '—'}
              </td>
              <td className="py-2 px-2.5 text-right font-mono font-semibold text-amber-800">
                {isOpPayable && periodOpeningBalance > 0 ? `Rs. ${periodOpeningBalance.toLocaleString()}` : '—'}
              </td>
            </tr>

            {periodTransactions.length > 0 ? (
              periodTransactions.map((row, idx) => (
                <tr key={row.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="py-2 px-2.5 font-medium whitespace-nowrap text-slate-700">{row.date}</td>
                  <td className="py-2 px-2.5 font-semibold text-slate-900">
                    {row.particulars}
                    {row.remarks && <span className="block text-[10px] text-slate-500 font-normal">{row.remarks}</span>}
                  </td>
                  <td className="py-2 px-2.5 font-mono text-slate-700">{row.referenceNo || '—'}</td>
                  <td className="py-2 px-2.5 text-right font-mono text-emerald-700 font-semibold">
                    {row.paymentIn > 0 ? `Rs. ${row.paymentIn.toLocaleString()}` : '—'}
                  </td>
                  <td className="py-2 px-2.5 text-right font-mono text-amber-800 font-semibold">
                    {row.paymentOut > 0 ? `Rs. ${row.paymentOut.toLocaleString()}` : '—'}
                  </td>
                  <td className="py-2 px-2.5 text-right font-mono font-bold text-slate-900">
                    Rs. {row.runningBalance.toLocaleString()}
                  </td>
                  <td className="py-2 px-2.5 text-right font-mono font-semibold text-emerald-700">
                    {row.receivable > 0 ? `Rs. ${row.receivable.toLocaleString()}` : '—'}
                  </td>
                  <td className="py-2 px-2.5 text-right font-mono font-semibold text-amber-800">
                    {row.payable > 0 ? `Rs. ${row.payable.toLocaleString()}` : '—'}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="py-4 text-center text-slate-400 text-xs italic">
                  No transaction entries found for the selected ledger account and period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <p className="text-[11px] text-slate-500 italic mt-3">
          Standalone ledger account statements are maintained independently from construction sites, suppliers, and employee payroll.
        </p>
      </div>
    </ReportLayout>
  );
}
