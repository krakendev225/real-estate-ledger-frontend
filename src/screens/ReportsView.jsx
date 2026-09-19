import React, { useState } from 'react';
import { Printer, Download, Building2, BookOpen, Layers, CheckCircle2 } from 'lucide-react';
import { translations } from '../i18n/translations';
import { exportSiteExpensesToExcel, exportKhataToExcel } from '../utils/excelExport';

export default function ReportsView({
  sites = [],
  accounts = [],
  onOpenSiteDetail,
  onOpenKhataDetail,
  lang = 'en'
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';

  // Generator 1: Site Report
  const [selectedSiteId, setSelectedSiteId] = useState(sites[0] ? sites[0].id : '');

  // Generator 2: Party Khata
  const [selectedAccountId, setSelectedAccountId] = useState(accounts[0] ? accounts[0].id : '');

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-[#D7D9D3] pb-4">
        <h1 className={`text-2xl sm:text-3xl font-black text-ink tracking-tight ${isUrdu ? 'urdu-font text-3xl' : ''}`}>
          {t.reportsTitle}
        </h1>
        <p className="text-xs text-ink-muted mt-0.5">
          {t.reportsSubtitle}
        </p>
      </div>

      {/* 3 Simple Generator Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* CARD 1: SITE EXPENSE REPORT */}
        <div className="bg-surface rounded-md border border-[#CBD0D3] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-9 h-9 rounded bg-registry/10 text-registry flex items-center justify-center mb-3">
              <Building2 className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-ink mb-1">
              {t.siteReport}
            </h2>
            <p className="text-xs text-ink-muted mb-4">
              {t.siteReportSub}
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-ink-muted mb-1">
                  Select Site:
                </label>
                <select
                  value={selectedSiteId}
                  onChange={(e) => setSelectedSiteId(e.target.value)}
                  className="w-full px-3 py-2 bg-surface border border-[#CBD0D3] rounded text-xs font-semibold text-ink"
                >
                  {sites.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="pt-5 mt-4 border-t border-[#E8EAE4] flex items-center gap-2">
            <button
              onClick={() => onOpenSiteDetail(selectedSiteId)}
              className="flex-1 py-2 bg-registry text-white rounded font-bold text-xs hover:bg-registry-hover shadow-xs transition-colors flex items-center justify-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>View & Print</span>
            </button>
          </div>
        </div>

        {/* CARD 2: PARTY KHATA STATEMENT */}
        <div className="bg-surface rounded-md border border-[#CBD0D3] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-9 h-9 rounded bg-cleared/10 text-cleared flex items-center justify-center mb-3">
              <BookOpen className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-ink mb-1">
              {t.partyReport}
            </h2>
            <p className="text-xs text-ink-muted mb-4">
              {t.partyReportSub}
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-ink-muted mb-1">
                  Select Party:
                </label>
                <select
                  value={selectedAccountId}
                  onChange={(e) => setSelectedAccountId(e.target.value)}
                  className="w-full px-3 py-2 bg-surface border border-[#CBD0D3] rounded text-xs font-semibold text-ink"
                >
                  {accounts.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.category})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="pt-5 mt-4 border-t border-[#E8EAE4] flex items-center gap-2">
            <button
              onClick={() => onOpenKhataDetail(selectedAccountId)}
              className="flex-1 py-2 bg-cleared text-white rounded font-bold text-xs hover:bg-emerald-700 shadow-xs transition-colors flex items-center justify-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>View & Print</span>
            </button>
          </div>
        </div>

        {/* CARD 3: ALL SITES SUMMARY */}
        <div className="bg-surface rounded-md border border-[#CBD0D3] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-9 h-9 rounded bg-concrete text-ink flex items-center justify-center mb-3">
              <Layers className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-ink mb-1">
              {t.companySummary}
            </h2>
            <p className="text-xs text-ink-muted mb-4">
              {t.companySummarySub}
            </p>

            <div className="bg-concrete/60 p-3 rounded border border-[#DCE0D9] text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-ink-muted">Active Sites:</span>
                <span className="font-bold text-ink">{sites.length} Sites</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Total Vendors:</span>
                <span className="font-bold text-ink">{accounts.length} Parties</span>
              </div>
            </div>
          </div>

          <div className="pt-5 mt-4 border-t border-[#E8EAE4]">
            <button
              onClick={handlePrint}
              className="w-full py-2 bg-surface border border-[#CBD0D3] text-ink hover:bg-concrete rounded font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Company Summary</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
