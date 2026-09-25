import React from 'react';
import ReportLayout from './ReportLayout';

export default function BankLedgerReport({ data, dateRange }) {
  if (!data || !data.bank) {
    return (
      <ReportLayout title="BANK LEDGER REPORT" subtitle="Bank account statement with opening balance and running balance">
        <div className="p-8 text-center text-slate-500 text-xs italic bg-slate-50 border border-slate-200">
          No bank account selected or no data available.
        </div>
      </ReportLayout>
    );
  }

  const { bank, kpis, ledger = [] } = data;

  const metadata = [
    { label: 'Bank', value: `${bank.bankName} — ${bank.accountTitle}` },
    { label: 'Account', value: bank.accountNumber },
    { label: 'Opening Date', value: bank.openingDate },
    { label: 'Generated', value: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) }
  ];

  const kpiCards = [
    { label: 'OPENING BALANCE', value: kpis.openingBalance },
    { label: 'TOTAL INFLOW', value: kpis.totalInflow, color: 'emerald' },
    { label: 'TOTAL OUTFLOW', value: kpis.totalOutflow, color: 'red' },
    { label: 'CURRENT BALANCE', value: kpis.currentBalance, color: kpis.currentBalance >= 0 ? 'emerald' : 'red' }
  ];

  return (
    <ReportLayout title="BANK LEDGER REPORT" subtitle="Bank account statement with opening balance and running balance" metadata={metadata} kpis={kpiCards} pageNumber={8}>
      <div>
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1 mb-2">
          BANK LEDGER
        </h3>
        <table className="w-full text-xs text-left border-collapse border border-slate-200">
          <thead>
            <tr className="bg-slate-900 text-white text-[10px] uppercase font-bold tracking-wider">
              <th className="py-2 px-2.5">Date</th>
              <th className="py-2 px-2.5">Source</th>
              <th className="py-2 px-2.5">Party / Recipient</th>
              <th className="py-2 px-2.5">Particulars</th>
              <th className="py-2 px-2.5">Ref.</th>
              <th className="py-2 px-2.5 text-right">Incoming</th>
              <th className="py-2 px-2.5 text-right">Outgoing</th>
              <th className="py-2 px-2.5 text-right">Running</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {ledger.length > 0 ? (
              ledger.map((row, idx) => (
                <tr key={row.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="py-2 px-2.5 font-medium whitespace-nowrap text-slate-700">{row.date}</td>
                  <td className="py-2 px-2.5 font-bold text-slate-900">{row.source}</td>
                  <td className="py-2 px-2.5 text-slate-700">{row.partyRecipient}</td>
                  <td className="py-2 px-2.5 text-slate-700">{row.particulars}</td>
                  <td className="py-2 px-2.5 font-mono text-slate-900">{row.ref}</td>
                  <td className="py-2 px-2.5 text-right font-mono text-emerald-700 font-semibold">
                    {row.incoming > 0 ? `Rs. ${row.incoming.toLocaleString()}` : '—'}
                  </td>
                  <td className="py-2 px-2.5 text-right font-mono text-red-700 font-semibold">
                    {row.outgoing > 0 ? `Rs. ${row.outgoing.toLocaleString()}` : '—'}
                  </td>
                  <td className="py-2 px-2.5 text-right font-mono font-bold text-slate-900">
                    Rs. {row.running.toLocaleString()}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="py-4 text-center text-slate-400 text-xs italic">
                  No bank ledger transactions found for the selected period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <p className="text-[11px] text-slate-500 italic mt-3">
          Pre-opening transactions, if displayed, are clearly marked and excluded from the post-opening running balance.
        </p>
      </div>
    </ReportLayout>
  );
}
