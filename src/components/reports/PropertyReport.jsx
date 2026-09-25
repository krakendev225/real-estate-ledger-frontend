import React from 'react';
import ReportLayout from './ReportLayout';

export default function PropertyReport({ data, dateRange }) {
  if (!data || !data.property) {
    return (
      <ReportLayout title="PROPERTY REPORT" subtitle="Property register and supporting record statement">
        <div className="p-8 text-center text-slate-500 text-xs italic bg-slate-50 border border-slate-200">
          No property selected or no data available.
        </div>
      </ReportLayout>
    );
  }

  const { property, kpis, activity = [], supportingDocuments = [] } = data;

  const metadata = [
    { label: 'Property', value: property.name },
    { label: 'Reference', value: property.code },
    { label: 'Status', value: property.status },
    { label: 'Generated', value: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) }
  ];

  const kpiCards = [
    { label: 'PROPERTY STATUS', value: kpis.propertyStatus, color: 'emerald' },
    { label: 'REFERENCE', value: kpis.reference },
    { label: 'DOCUMENTS', value: String(kpis.documentsCount || 0).padStart(2, '0') }
  ];

  return (
    <ReportLayout title="PROPERTY REPORT" subtitle="Property register and supporting record statement" metadata={metadata} kpis={kpiCards} pageNumber={4}>
      {/* PROPERTY DETAILS */}
      <div>
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1 mb-2">
          PROPERTY DETAILS
        </h3>
        <div className="grid grid-cols-2 bg-slate-50 border border-slate-200 text-xs divide-x divide-y divide-slate-200">
          <div className="flex px-3 py-2 justify-between">
            <span className="text-slate-500 font-semibold">Property</span>
            <span className="font-bold text-slate-900">{property.name}</span>
          </div>
          <div className="flex px-3 py-2 justify-between">
            <span className="text-slate-500 font-semibold">Reference No.</span>
            <span className="font-bold text-slate-900">{property.code}</span>
          </div>
          <div className="flex px-3 py-2 justify-between">
            <span className="text-slate-500 font-semibold">Location</span>
            <span className="font-bold text-slate-900">{property.location}</span>
          </div>
          <div className="flex px-3 py-2 justify-between">
            <span className="text-slate-500 font-semibold">Status</span>
            <span className="font-bold text-slate-900 capitalize">{property.status}</span>
          </div>
          <div className="flex px-3 py-2 justify-between">
            <span className="text-slate-500 font-semibold">Date Added</span>
            <span className="font-bold text-slate-900">{property.createdAt}</span>
          </div>
          <div className="flex px-3 py-2 justify-between">
            <span className="text-slate-500 font-semibold">Notes</span>
            <span className="font-bold text-slate-900">{property.description}</span>
          </div>
        </div>
      </div>

      {/* ACTIVITY / FINANCIAL REFERENCES */}
      <div className="pt-2">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1 mb-2">
          ACTIVITY / FINANCIAL REFERENCES
        </h3>
        <table className="w-full text-xs text-left border-collapse border border-slate-200">
          <thead>
            <tr className="bg-slate-900 text-white text-[10px] uppercase font-bold tracking-wider">
              <th className="py-2 px-2.5">Date</th>
              <th className="py-2 px-2.5">Type</th>
              <th className="py-2 px-2.5">Description</th>
              <th className="py-2 px-2.5">Reference</th>
              <th className="py-2 px-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {activity.length > 0 ? (
              activity.map((row, idx) => (
                <tr key={row.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="py-2 px-2.5 font-medium whitespace-nowrap text-slate-700">{row.date}</td>
                  <td className="py-2 px-2.5 font-medium text-slate-900">{row.type}</td>
                  <td className="py-2 px-2.5 text-slate-700">{row.description}</td>
                  <td className="py-2 px-2.5 font-mono text-slate-900">{row.reference}</td>
                  <td className="py-2 px-2.5 text-right font-mono font-bold text-slate-900">Rs. {row.amount.toLocaleString()}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="py-4 text-center text-slate-400 text-xs italic">
                  No activity or financial reference records for the selected property.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* SUPPORTING DOCUMENTS */}
      <div className="pt-2">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1 mb-2">
          SUPPORTING DOCUMENTS
        </h3>
        <table className="w-full text-xs text-left border-collapse border border-slate-200">
          <thead>
            <tr className="bg-slate-900 text-white text-[10px] uppercase font-bold tracking-wider">
              <th className="py-2 px-2.5">Document</th>
              <th className="py-2 px-2.5">Type</th>
              <th className="py-2 px-2.5">Date Added</th>
              <th className="py-2 px-2.5">Reference</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {supportingDocuments.length > 0 ? (
              supportingDocuments.map((row, idx) => (
                <tr key={row.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="py-2 px-2.5 font-semibold text-slate-900">{row.documentName}</td>
                  <td className="py-2 px-2.5 font-medium text-slate-700">{row.type}</td>
                  <td className="py-2 px-2.5 text-slate-700">{row.dateAdded}</td>
                  <td className="py-2 px-2.5 font-mono text-slate-900">{row.reference}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="py-4 text-center text-slate-400 text-xs italic">
                  No supporting documents attached to this property.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </ReportLayout>
  );
}
