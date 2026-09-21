import React from 'react';
import { Plus, ArrowRight, MapPin, Building2 } from 'lucide-react';
import { translations } from '../i18n/translations';

export default function SitesOverview({
  sites = [],
  onSelectSite,
  onOpenNewSite,
  onOpenNewExpense,
  onToggleSiteStatus,
  lang = 'en',
  currentUser
}) {
  const t = translations[lang] || translations.en;
  const isUrdu = lang === 'ur';

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-erp-border pb-4">
        <div>
          <h1 className={`text-xl sm:text-2xl font-bold text-ink tracking-tight ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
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
              className="px-3.5 py-1.5 bg-surface text-ink border border-erp-border rounded-md font-semibold text-xs hover:bg-concrete transition-colors shadow-xs"
            >
              {t.addSite}
            </button>
            <button
              onClick={() => onOpenNewExpense()}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-registry text-white rounded-md font-bold text-xs hover:bg-registry-hover transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.newExpense}</span>
            </button>
          </div>
        )}
      </div>

      {/* Construction Site Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {sites.map((site) => (
          <div
            key={site.id}
            onClick={() => onSelectSite(site.id)}
            className="bg-surface rounded-erp border border-erp-border hover:border-registry p-5 cursor-pointer shadow-erp hover:shadow-erp-hover transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-registry bg-registry-light px-2 py-0.5 rounded border border-registry-border">
                    {site.code || "SITE"}
                  </span>
                  {currentUser?.role === 'admin' ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSiteStatus && onToggleSiteStatus(site.id, site.status || 'active');
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border transition-colors ${
                        site.status === 'inactive'
                          ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                      }`}
                      title="Click to toggle Active / Inactive status"
                    >
                      {site.status === 'inactive' ? 'Inactive' : 'Active'}
                    </button>
                  ) : (
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                      site.status === 'inactive'
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}>
                      {site.status === 'inactive' ? 'Inactive' : 'Active'}
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-ink-light font-medium">
                  {site.expenseCount || 0} entries
                </span>
              </div>

              <h2 className={`text-base font-bold text-ink group-hover:text-registry transition-colors ${isUrdu ? 'urdu-font text-lg' : ''}`}>
                {site.name}
              </h2>

              {site.location && (
                <p className="text-xs text-ink-muted flex items-center gap-1 mt-1 mb-4">
                  <MapPin className="w-3.5 h-3.5 text-ink-light shrink-0" />
                  <span className="truncate">{site.location}</span>
                </p>
              )}
            </div>

            {/* Structured Financial KPI Container */}
            <div className="pt-4 border-t border-erp-border space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <span className="text-[10px] font-semibold uppercase text-ink-light block truncate">
                    {t.totalCost || "Total Cost"}
                  </span>
                  <div className="text-sm sm:text-base font-bold text-ink tabular-nums tracking-tight">
                    Rs. {Number(site.totalCost ?? site.totalSpent ?? 0).toLocaleString('en-PK')}
                  </div>
                </div>

                <div className="text-center">
                  <span className="text-[10px] font-semibold uppercase text-ink-light block truncate">
                    {t.paidAmount || "Paid Amount"}
                  </span>
                  <div className="text-sm sm:text-base font-bold text-cleared tabular-nums tracking-tight">
                    Rs. {Number(site.paidAmount ?? site.totalPaid ?? 0).toLocaleString('en-PK')}
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-semibold uppercase text-baqaya block truncate">
                    {t.pendingPayment || "Pending Payment"}
                  </span>
                  <div className="text-sm sm:text-base font-bold text-baqaya tabular-nums tracking-tight">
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
                className="w-full py-2 bg-workspace group-hover:bg-registry group-hover:text-white text-ink rounded-md font-bold text-xs transition-colors flex items-center justify-center gap-1.5 border border-erp-border group-hover:border-registry"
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
