import React from 'react';

export default function ReportLayout({
  title,
  subtitle,
  metadata = [],
  kpis = [],
  children,
  pageNumber = 1,
  footerNote = "Confidential — Report Template"
}) {
  const generatedDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  return (
    <div className="report-page bg-white text-slate-900 font-sans p-8 max-w-[210mm] mx-auto shadow-md print:shadow-none print:p-0 print:max-w-none w-full min-h-[297mm] flex flex-col justify-between select-text border border-slate-200 print:border-none">
      <div>
        {/* TOP BRAND HEADER */}
        <div className="flex justify-between items-center border-b border-slate-300 pb-2 mb-6">
          <span className="font-extrabold text-xs tracking-wider text-slate-800 uppercase">REAL ESTATE ERP</span>
          <span className="text-[10px] text-slate-500 font-medium">Business System v2.0</span>
        </div>

        {/* REPORT TITLE BLOCK */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{title}</h1>
          {subtitle && <p className="text-xs text-slate-500 font-medium mt-1">{subtitle}</p>}
        </div>

        {/* METADATA GRID */}
        {metadata && metadata.length > 0 && (
          <div className="mb-6 grid grid-cols-2 bg-slate-50 border border-slate-200 rounded-sm text-xs divide-x divide-y divide-slate-200">
            {metadata.map((item, idx) => (
              <div key={idx} className="flex px-3 py-2 justify-between items-center">
                <span className="text-slate-500 font-semibold">{item.label}</span>
                <span className="font-bold text-slate-900">{item.value || '—'}</span>
              </div>
            ))}
          </div>
        )}

        {/* KPI SUMMARY CARDS GRID */}
        {kpis && kpis.length > 0 && (
          <div className={`mb-6 grid gap-3 ${kpis.length === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
            {kpis.map((kpi, idx) => {
              let colorClass = "text-slate-900";
              if (kpi.color === 'emerald' || kpi.color === 'green') colorClass = "text-emerald-700";
              if (kpi.color === 'red') colorClass = "text-red-700";

              return (
                <div key={idx} className="border border-slate-200 bg-slate-50/50 p-3 rounded-sm flex flex-col justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{kpi.label}</span>
                  <span className={`text-base font-black tracking-tight mt-1.5 font-mono ${colorClass}`}>
                    {typeof kpi.value === 'number' ? `Rs. ${kpi.value.toLocaleString()}` : (kpi.value || 'Rs. 0')}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* MAIN REPORT BODY */}
        <div className="space-y-6">
          {children}
        </div>
      </div>

      {/* FOOTER */}
      <div className="border-t border-slate-300 pt-3 mt-8 flex justify-between items-center text-[10px] text-slate-400 font-medium">
        <span>{footerNote}</span>
        <span>Page {pageNumber}</span>
      </div>
    </div>
  );
}
