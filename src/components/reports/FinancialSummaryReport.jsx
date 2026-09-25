import React, { useState } from 'react';
import ReportLayout from './ReportLayout';

export default function FinancialSummaryReport({ data, dateRange, currentUser }) {
  const [managementNotes, setManagementNotes] = useState(
    "Notes / observations / explanations for unusual movements, outstanding amounts, or management review items."
  );

  if (!data) {
    return (
      <ReportLayout title="FINANCIAL SUMMARY" subtitle="Management-level financial position for the selected period">
        <div className="p-8 text-center text-slate-500 text-xs italic bg-slate-50 border border-slate-200">
          No financial summary data available.
        </div>
      </ReportLayout>
    );
  }

  const { outgoing = {}, incoming = {}, cashAndBank = {} } = data;

  const metadata = [
    { label: 'Reporting Period', value: dateRange?.from && dateRange?.to ? `${dateRange.from} – ${dateRange.to}` : 'All Time' },
    { label: 'Prepared For', value: 'Management' },
    { label: 'Prepared By', value: currentUser?.name || 'Administrator' },
    { label: 'Generated', value: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) }
  ];

  return (
    <ReportLayout title="FINANCIAL SUMMARY" subtitle="Management-level financial position for the selected period" metadata={metadata} pageNumber={9}>
      {/* SECTION 1: OUTGOING / COSTS */}
      <div>
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1 mb-2">
          OUTGOING / COSTS
        </h3>
        <div className="grid grid-cols-4 gap-3">
          <div className="border border-slate-200 bg-slate-50/50 p-3 rounded-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">PROJECT COST</span>
            <div className="text-base font-black tracking-tight mt-1.5 font-mono text-slate-900">
              Rs. {(outgoing.projectCost || 0).toLocaleString()}
            </div>
          </div>
          <div className="border border-slate-200 bg-slate-50/50 p-3 rounded-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">PROJECT PAID</span>
            <div className="text-base font-black tracking-tight mt-1.5 font-mono text-emerald-700">
              Rs. {(outgoing.projectPaid || 0).toLocaleString()}
            </div>
          </div>
          <div className="border border-slate-200 bg-slate-50/50 p-3 rounded-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">PENDING SITE CLEARANCE</span>
            <div className="text-base font-black tracking-tight mt-1.5 font-mono text-red-700">
              Rs. {(outgoing.pendingSiteClearance || 0).toLocaleString()}
            </div>
          </div>
          <div className="border border-slate-200 bg-slate-50/50 p-3 rounded-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">SUPPLIER OUTSTANDING</span>
            <div className="text-base font-black tracking-tight mt-1.5 font-mono text-red-700">
              Rs. {(outgoing.supplierOutstanding || 0).toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: INCOMING / EARNINGS */}
      <div className="pt-2">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1 mb-2">
          INCOMING / EARNINGS
        </h3>
        <div className="grid grid-cols-3 gap-3">
          <div className="border border-slate-200 bg-slate-50/50 p-3 rounded-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">TOTAL BILLED</span>
            <div className="text-base font-black tracking-tight mt-1.5 font-mono text-slate-900">
              Rs. {(incoming.totalBilled || 0).toLocaleString()}
            </div>
          </div>
          <div className="border border-slate-200 bg-slate-50/50 p-3 rounded-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">TOTAL RECEIVED</span>
            <div className="text-base font-black tracking-tight mt-1.5 font-mono text-emerald-700">
              Rs. {(incoming.totalReceived || 0).toLocaleString()}
            </div>
          </div>
          <div className="border border-slate-200 bg-slate-50/50 p-3 rounded-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">PENDING RECEIPT</span>
            <div className="text-base font-black tracking-tight mt-1.5 font-mono text-red-700">
              Rs. {(incoming.pendingReceipt || 0).toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: CASH & BANK */}
      <div className="pt-2">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1 mb-2">
          CASH & BANK
        </h3>
        <div className="grid grid-cols-3 gap-3">
          <div className="border border-slate-200 bg-slate-50/50 p-3 rounded-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">CASH BALANCE</span>
            <div className="text-base font-black tracking-tight mt-1.5 font-mono text-slate-900">
              Rs. {(cashAndBank.cashBalance || 0).toLocaleString()}
            </div>
          </div>
          <div className="border border-slate-200 bg-slate-50/50 p-3 rounded-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">BANK BALANCE</span>
            <div className="text-base font-black tracking-tight mt-1.5 font-mono text-slate-900">
              Rs. {(cashAndBank.bankBalance || 0).toLocaleString()}
            </div>
          </div>
          <div className="border border-slate-200 bg-slate-50/50 p-3 rounded-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">LIQUID BALANCE</span>
            <div className="text-base font-black tracking-tight mt-1.5 font-mono text-emerald-700">
              Rs. {(cashAndBank.liquidBalance || 0).toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4: MANAGEMENT NOTES */}
      <div className="pt-2">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1 mb-2">
          MANAGEMENT NOTES
        </h3>
        <div className="border border-slate-200 p-3 bg-slate-50 rounded-sm">
          <textarea
            value={managementNotes}
            onChange={(e) => setManagementNotes(e.target.value)}
            className="w-full text-xs text-slate-700 bg-transparent border-none focus:outline-none resize-none no-print"
            rows={3}
          />
          <div className="hidden print:block text-xs text-slate-700 min-h-[60px] whitespace-pre-wrap">
            {managementNotes}
          </div>
        </div>
        <p className="text-[11px] text-slate-500 italic mt-3">
          This summary separates billed/received activity from actual financial movements. Future payroll obligations are not treated as actual payments.
        </p>
      </div>
    </ReportLayout>
  );
}
