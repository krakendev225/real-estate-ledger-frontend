import React from 'react';
import { Plus, ArrowRight, MapPin, Building2 } from 'lucide-react';
import { translations } from '../i18n/translations';

export default function SitesOverview({
  sites = [],
  onSelectSite,
  onOpenNewSite,
  onOpenNewExpense,
  lang = 'en',
  currentUser
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';

  return (
    <div className="space-y-6">
      {/* Header: Construction Sites + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D7D9D3] pb-4">
        <div>
          <h1 className={`text-2xl sm:text-3xl font-black text-ink tracking-tight ${isUrdu ? 'urdu-font text-3xl' : ''}`}>
            {isUrdu ? "تعمیراتی سائٹس" : "Construction Sites"}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            {isUrdu 
              ? "سائٹ منتخب کریں تاکہ اخراجات کی کیٹیگریز (سیمنٹ، سریا، لیبر وغیرہ) دیکھ سکیں" 
              : "Select a construction site to see its expense categories (Cement, Steel, Labour, etc.)"}
          </p>
        </div>

        {currentUser?.role === 'admin' && (
          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenNewSite}
              className="px-3.5 py-2 bg-surface text-ink border border-[#CBD0D3] rounded font-semibold text-xs hover:bg-concrete transition-colors shadow-xs"
            >
              {t.addSite}
            </button>
            <button
              onClick={() => onOpenNewExpense()}
              className="flex items-center gap-1.5 px-4 py-2 bg-registry text-white rounded font-bold text-xs hover:bg-registry-hover transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>{t.newExpense}</span>
            </button>
          </div>
        )}
      </div>

      {/* Clean Construction Site Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {sites.map((site) => (
          <div
            key={site.id}
            onClick={() => onSelectSite(site.id)}
            className="bg-surface rounded-md border border-[#CBD0D3] hover:border-registry p-5 cursor-pointer shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-registry bg-registry-light px-2 py-0.5 rounded border border-registry-border">
                  {site.code || "SITE"}
                </span>
                <span className="text-[11px] text-ink-light font-medium">
                  {site.expenseCount || 0} entries
                </span>
              </div>

              <h2 className={`text-lg font-bold text-ink group-hover:text-registry transition-colors mt-2 ${isUrdu ? 'urdu-font text-xl' : ''}`}>
                {site.name}
              </h2>

              {site.location && (
                <p className="text-xs text-ink-muted flex items-center gap-1 mt-1 mb-4">
                  <MapPin className="w-3.5 h-3.5 text-ink-light shrink-0" />
                  <span className="truncate">{site.location}</span>
                </p>
              )}
            </div>

            {/* Total Cost, Paid Amount & Pending Payment Block */}
            <div className="pt-4 border-t border-[#E8EAE4] space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase text-ink-light block truncate">
                    {t.totalCost || "Total Cost"}
                  </span>
                  <div className="text-base font-black text-ink tabular-nums tracking-tight">
                    Rs. {Number(site.totalCost ?? site.totalSpent ?? 0).toLocaleString('en-PK')}
                  </div>
                </div>

                <div className="text-center">
                  <span className="text-[10px] font-bold uppercase text-ink-light block truncate">
                    {t.paidAmount || "Paid Amount"}
                  </span>
                  <div className="text-base font-black text-emerald-700 tabular-nums tracking-tight">
                    Rs. {Number(site.paidAmount ?? site.totalPaid ?? 0).toLocaleString('en-PK')}
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-bold uppercase text-baqaya block truncate">
                    {t.pendingPayment || "Pending Payment"}
                  </span>
                  <div className="text-base font-black text-baqaya tabular-nums tracking-tight">
                    Rs. {Number(site.pendingPayment ?? site.totalBaqaya ?? site.payable ?? 0).toLocaleString('en-PK')}
                  </div>
                </div>
              </div>

              {/* Action Button: Open Site */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSite(site.id);
                }}
                className="w-full py-2 bg-concrete group-hover:bg-registry group-hover:text-white text-ink rounded font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <span>{isUrdu ? "سائٹ کھولیں" : "Open Site"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
